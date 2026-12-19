<callout icon="" color="blue_bg">
<b>In one line.</b> Never store user files on the app server. Put them in object storage (S3), let the browser upload straight to it with a short-lived signed link, and split huge files into parts that upload in parallel and retry on their own.
</callout>

## The problem

Students now upload notes and videos. The first version saved each file to the app server's disk. It broke in two ways:

1. With two servers, a file saved on server A is invisible to server B. Half the downloads fail.
2. A teacher tried to upload a 200 GB lecture archive. The request went through the app server, ran for hours, hit a timeout at 70%, and had to start again from zero.

This lesson fixes both, and ends with the full answer to the interview question "how would you upload a 200 GB file to S3?"

## Three kinds of storage

| Kind | What it is | Picture | Example |
| --- | --- | --- | --- |
| Block | A raw disk attached to one server | A hard drive in one machine | AWS EBS |
| File | A shared folder many servers can mount | A network drive | AWS EFS |
| Object | Files stored by key, over HTTP, with no limit on count | A giant warehouse with labelled boxes | AWS S3 |

For user uploads, <b>object storage</b> wins: it is cheap, huge, built to survive disk failures (data is copied across several data centres), and reachable by any server or browser over HTTP.

### How S3 is organised

- A <b>bucket</b> is a top-level container with a globally unique name.
- An <b>object</b> is a file plus a little metadata, stored under a <b>key</b>, such as `uploads/user42/notes.pdf`.
- The slashes only look like folders. S3 has no real folder tree. The key is just one long name.
- Objects are written whole. You replace an object; you do not edit part of it.

## Presigned URLs: upload without touching your server

If a 200 GB file goes through your app server, that server's bandwidth, memory and request timeouts are all in the way, and you pay for every byte twice. The better design keeps your server out of the data path.

A <b>presigned URL</b> is a normal S3 link with a signature built in, created by your server using its credentials. It says "whoever holds this link may upload exactly this object, for the next 10 minutes". The server never hands out its keys; it hands out one narrow, expiring permission.

The flow:

1. The browser asks your API: "I want to upload `notes.pdf`".
2. Your API checks the user is logged in and allowed, then creates a presigned URL for a key it chooses (for example `uploads/user42/<random-id>.pdf`) and returns it.
3. The browser uploads straight to S3 using that URL.
4. S3 tells your system it finished, through an <b>event notification</b>. A worker (Module 6) then processes the file.

<div class="billu-visual" data-name="presigned-upload"></div>

Downloads work the same way: a presigned GET URL lets one user fetch one private file for a short time, with no public bucket.

## Multipart upload: the 200 GB answer

A single upload request is fragile. One dropped connection and everything restarts. S3 also limits a single upload to 5 GB. <b>Multipart upload</b> solves both.

1. <b>Start.</b> Your API asks S3 to begin a multipart upload and gets an upload id.
2. <b>Split.</b> The browser cuts the file into parts. S3 allows parts between 5 MB and 5 GB, with at most 10,000 parts. For 200 GB, 100 MB parts give 2,000 parts, comfortably inside the limits. The smaller bound is a reason too: 200 GB divided by 10,000 is 20 MB, so parts must be at least that.
3. <b>Upload in parallel.</b> The API signs one presigned URL per part (or in batches). The browser uploads several parts at once, say 5 or 10. Each part returns an `ETag` (a fingerprint) the browser keeps.
4. <b>Retry only what failed.</b> If part 1,134 fails, send just that 100 MB again. Nothing else is lost.
5. <b>Resume.</b> The upload id and the list of finished parts can be asked from S3 at any time. After a closed laptop or lost Wi-Fi, the browser asks "which parts do you have?", and continues.
6. <b>Complete.</b> The browser sends the list of part numbers and ETags. S3 stitches them into one object.

<div class="billu-visual" data-name="multipart"></div>

Extras that make the answer sound senior:

- <b>Checksums.</b> Compute a hash of each part so corruption is caught. S3 can verify checksums on upload.
- <b>Clean up abandoned uploads.</b> Unfinished parts cost money. A lifecycle rule should abort incomplete multipart uploads after a few days.
- <b>Speed.</b> Transfer Acceleration or a nearby region helps users far from the bucket. Parallelism helps most.
- <b>Progress.</b> The browser can show a progress bar from finished parts.

## After the upload

The file in S3 is only the beginning. Usually something must happen next: a thumbnail, a virus scan, a video converted to several resolutions.

1. S3 emits an <b>event</b> when an object is created.
2. The event goes to a queue or a Lambda (Module 6).
3. A worker processes the file and writes results back, then updates the database row for that upload from "uploading" to "ready".

Keep the database row (id, owner, key, size, status). The file lives in S3; the facts about it live in the database.

## Delivering files to users

| Need | How |
| --- | --- |
| Public images and scripts | S3 behind a CDN (CloudFront), cached at the edge |
| Private files | Short-lived presigned URLs, or CloudFront signed URLs |
| Video seeking | The player asks for byte ranges (`Range` header), and S3 supports it |
| Big videos for everyone | Convert to chunks (HLS or DASH) so the player loads only what it plays |

## Storage classes and cost

Data you rarely touch should cost less. S3 has classes:

| Class | Use it for | Trade-off |
| --- | --- | --- |
| Standard | Frequently used files | Highest price per GB |
| Infrequent access | Read now and then | Cheaper storage, small retrieval fee |
| Glacier (archive) | Backups, old lectures | Very cheap storage, but retrieval takes minutes to hours |

A <b>lifecycle rule</b> moves objects automatically, for example "after 90 days, move to a cheaper class, after 1 year, archive". You pay for three things: storage, requests, and data going out to the internet. Data coming in is free.

## Security basics

- Buckets are <b>private by default</b>. Keep them private and use "block public access".
- Many data leaks are public buckets by mistake. Interviewers like hearing you know this.
- Presigned URLs expire, and should be scoped to one key.
- Validate file type and size on the server when issuing the URL. Never trust the filename from the browser.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| Object storage | S3 | "It's in the bucket" |
| One-time upload permission | Presigned URL | "Generate a presigned URL" |
| Big uploads in parts | S3 multipart upload | "Use multipart above 100 MB" |
| Faster uploads from far away | S3 Transfer Acceleration | "Turn on acceleration" |
| React when a file arrives | S3 event notifications | "An S3 event triggers the Lambda" |
| Cheap archive | S3 Glacier | "Lifecycle it to Glacier" |
| Disk for one server / shared folder | EBS / EFS | Block and file storage |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "Generate a presigned URL." | Create a temporary signed link so the client can upload or download directly. |
| "The bucket isn't public." | Correct and safe. Files are reached through signed or CDN links. |
| "Use multipart above 100 MB." | Split large files into parts for speed and resilience. |
| "Lifecycle it to Glacier." | Automatically move old files to cheap archive storage. |
| "It's an object, not a file." | It is stored whole by key; you cannot edit part of it. |
| "Abort the incomplete uploads." | Delete leftover parts of failed multipart uploads. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "How would you let users upload a 200 GB file to S3?"</b>

1. <b>Keep my servers out of the data path.</b> The client uploads directly to S3 using presigned URLs; my API only authorises and signs.
2. <b>Use multipart upload.</b> A single PUT is limited to 5 GB and is fragile. The API starts a multipart upload and returns an upload id.
3. <b>Choose a part size.</b> S3 allows at most 10,000 parts, so 200 GB needs at least 20 MB per part. I would use 100 MB, giving about 2,000 parts.
4. <b>Upload in parallel.</b> The client asks for a presigned URL per part and uploads 5 to 10 at once. Each part's ETag is saved locally.
5. <b>Handle failures.</b> A failed part is retried alone. If the browser closes, the client asks S3 which parts exist (list parts) and resumes from there.
6. <b>Verify and complete.</b> Checksums per part catch corruption. At the end the client sends the part list to complete the upload.
7. <b>Process afterwards.</b> The S3 event goes to a queue; a worker scans or transcodes the file and updates the database row to "ready".
8. <b>Operate it.</b> A lifecycle rule aborts unfinished uploads after a few days, the bucket is private, and the file is served through CloudFront or presigned URLs.
9. <b>Trade-offs.</b> More client logic and more requests, in exchange for resilience, speed and no load on my servers.
</callout>

Stretch question: <b>"Design a YouTube-style upload pipeline."</b> Reuse the above, then add: a transcoding queue producing several resolutions, a thumbnail step, storing the results back in S3, serving through a CDN, and a metadata database with a status field. Module 13 revisits this.

## Try it yourself

In the AWS console (a free account is enough), create a bucket, upload a small file, and click "Share with presigned URL" or open the object's properties. Note the URL contains a signature and an expiry. Try opening it after it expires.

## Explain it back

<details>
<summary>1. Why not save uploads on the app server's disk?</summary>

Another server cannot see them, the disk is lost if the server is replaced, and large uploads occupy the server's bandwidth and time.
</details>

<details>
<summary>2. What is a presigned URL?</summary>

A normal S3 link with a signature that allows one specific action on one specific object for a short time, created by your server without sharing its credentials.
</details>

<details>
<summary>3. Why multipart upload for big files?</summary>

Single uploads are limited to 5 GB and restart from zero on failure. Multipart splits the file, uploads parts in parallel, retries only failed parts and can resume.
</details>

<details>
<summary>4. How do you pick the part size for a 200 GB file?</summary>

At most 10,000 parts means at least 20 MB each. A round figure like 100 MB gives about 2,000 parts and good parallelism.
</details>

<details>
<summary>5. What happens after the file lands in S3?</summary>

An event triggers a queue or function, a worker processes the file, and the database record changes to ready.
</details>

<details>
<summary>6. Name three things that cost money in S3.</summary>

Storage, requests, and data transferred out to the internet. Unfinished multipart uploads also take storage until cleaned up.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Block / file / object storage | Disk / shared folder / key-addressed files over HTTP |
| Bucket | Top-level container in S3 |
| Key | The full name of an object |
| Presigned URL | A temporary signed link for one action |
| Multipart upload | Uploading in parts, in parallel |
| ETag | A fingerprint returned for each uploaded part |
| Event notification | A message sent when an object changes |
| Lifecycle rule | Automatic move or delete after some days |
| Glacier | Very cheap archive storage |
| Private by default | A bucket nobody can read without permission |
| Range request | Fetching part of a file, for video seeking |

Next: <b>Module 8</b> answers a different question: who is allowed to do what?
