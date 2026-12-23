BE.chapter({
  n: 8, title: "Virtual machines and containers", lines: ["VMs and", "containers"],
  topics: [["virtual machine", "hypervisor", "container"], ["namespaces", "cgroups", "image layers"]],
  example: "Running example: houses, and flats in one building",
  blurb: "Virtual machine against container, hypervisors, namespaces, cgroups, image layers and when to use which.",
  covers: "virtual machines, type 1 and type 2 hypervisors, containers, Linux namespaces, cgroups, copy-on-write image layers, process 1 and signals in a container, isolation and security, choosing between VM, container and serverless",
  intro: "\"It works on my machine.\" Virtual machines and containers are two answers to this problem. A container is not a small computer. It is a normal process with walls around it.",
  points: ["What a virtual machine really copies", "What a container really is", "Namespaces: what you can see", "Cgroups: how much you can use", "Why the second image downloads so fast"],
  scenes: [
    {
      name: "VM", h2: "A virtual machine: a computer inside a computer",
      simple: "You buy land and build separate houses. Each house has its own water, its own power and its own door. It is safe and private, but building a house takes time and money.",
      tech: "A **hypervisor** gives each **virtual machine** its own virtual CPU, memory, disk and network card. Inside runs a complete **guest OS** with its own kernel. **Type 1** runs directly on the hardware: VMware ESXi, Hyper-V, KVM. **Type 2** is an app on your normal system: VirtualBox. Modern CPUs help with special instructions, so the speed loss is small. The cost is size and time: gigabytes of disk, and it must **boot** an operating system. **EC2** servers are virtual machines.",
      say: "A VM has virtual hardware and its own kernel, managed by a hypervisor. Isolation is strong, but it is heavier and takes longer to start.",
      draw: k => `
        ${k.box('h', -430, 150, 860, 70, k.in(0, 197, 'server hardware', 's32'), k.C.lgreen)}${k.box('y', -430, 65, 860, 70, k.in(0, 112, 'hypervisor', 's32'), k.C.focus)}
        ${[0, 1, 2].map(i => { const x = -430 + i * 295; return k.box('v' + i, x, -300, 270, 350, '', k.C.card) + k.box('o' + i, x + 20, -80, 230, 110, k.in(x + 135, -35, 'guest OS', 's32') + k.in(x + 135, 6, 'own kernel', 's26 cd'), k.C.lblue) + k.pill('l' + i, x + 135, -130, 'libraries', k.C.lpurple, 26) + k.pill('a' + i, x + 135, -215, 'app ' + 'ABC'[i], k.C.lamber, 34); }).join('')}
        ${k.t('t', 0, 290, 'strong walls, but gigabytes and a full boot', 's34')}`,
      anim: a => { a.pop('h', 0.4); a.pop('y', 1.3); a.pop('v0 v1 v2', 2.4, 0.15); a.pop('o0 o1 o2', 3.6, 0.2); a.pop('l0 l1 l2', 4.8, 0.15); a.pop('a0 a1 a2', 5.8, 0.15); a.flash('o0 o1 o2', 7, 'terra', 3); a.fin('t', 7.6); }
    },
    {
      name: "Container", h2: "A container: a process with walls",
      simple: "Now build one house with many flats. All flats share the same water and power, but each has its own door and its own kitchen. A new flat is ready in a moment.",
      tech: "A **container** is a normal **process** on the host. It shares the **host kernel** and brings only its own files and libraries. So it starts in well under a second and is often only megabytes big. You can run many more of them on one server. Because the kernel is shared, a Linux container needs a **Linux kernel**. On Windows or a Mac, Docker quietly runs a small Linux **VM**. The walls are thinner than in a VM: a bug in the kernel concerns everybody.",
      say: "A container is an isolated process that shares the host kernel. It starts fast and is small, but isolation is weaker than a VM because the kernel is shared.",
      draw: k => `
        ${k.box('h', -430, 150, 860, 70, k.in(0, 197, 'server hardware', 's32'), k.C.lgreen)}${k.box('o', -430, 65, 860, 70, k.in(0, 112, 'one host OS, one kernel', 's32'), k.C.lblue)}${k.box('d', -430, -10, 860, 60, k.in(0, 32, 'container engine: Docker, containerd', 's28'), k.C.focus)}
        ${[0, 1, 2, 3, 4].map(i => { const x = -430 + i * 175; return k.box('c' + i, x, -200, 160, 175, k.in(x + 80, -140, 'app ' + 'ABCDE'[i], 's32') + k.in(x + 80, -88, 'its own', 's24 cd') + k.in(x + 80, -56, 'libraries', 's24 cd'), k.C.lamber); }).join('')}
        ${k.pill('p1', -220, -275, 'start: under a second', k.C.lgreen, 30)}${k.pill('p2', 220, -275, 'size: megabytes', k.C.lgreen, 30)}
        ${k.t('t', 0, 290, 'no second kernel, so it is small and quick', 's36 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('o', 1.2); a.pop('d', 2.2); a.pop('c0', 3.2); a.pop('c1', 3.6); a.pop('c2 c3 c4', 4, 0.12); a.pop('p1', 5.4); a.pop('p2', 6); a.flash('o', 7, 'terra', 3); a.fin('t', 7.5); }
    },
    {
      name: "Namespaces", h2: "Namespaces: what a process can see",
      simple: "In your flat you have a room number 1, a kitchen and a letter box. The neighbour also has a room number 1. Nobody sees the rooms of the others.",
      tech: "Linux **namespaces** give a process its own view. **PID**: inside, your app is process **1**, but on the host it is, for example, 4711. **Network**: its own IP address and ports, so two containers can both use port 3000 inside. **Mount**: its own file tree. **UTS**: its own host name. **IPC** and **user**: root inside can be a normal user outside. Because your app is process 1, it must handle the **SIGTERM** signal, or the container is killed hard after a short wait.",
      say: "Namespaces isolate what a process can see: PIDs, network, mounts, host name and users. The app is PID 1 inside, so it should handle SIGTERM for a clean stop.",
      draw: k => `
        ${k.box('h', -460, -310, 920, 460, k.in(-330, -268, 'host', 's32'), k.C.lblue)}
        ${[0, 1].map(i => { const x = -430 + i * 440; return k.box('c' + i, x, -245, 420, 250, k.in(x + 210, -205, 'container ' + 'AB'[i], 's32'), k.C.card) + ['PID 1', 'port 3000', 'IP 172.17.0.' + (i + 2), 'files: /'].map((s, j) => k.pill('p' + i + j, x + (j % 2 ? 300 : 110), -145 + (j >> 1) * 80, s, k.C.lamber, j === 2 ? 24 : 26)).join(''); }).join('')}
        ${[0, 1].map(i => k.pill('r' + i, -220 + i * 440, 85, 'on the host: PID ' + [4711, 4836][i], k.C.focus, 28)).join('')}${[0, 1].map(i => k.arrow('a' + i, -220 + i * 440, 12, -220 + i * 440, 55, k.C.ink, 5, 16)).join('')}
        ${k.t('t', 0, 215, 'both think they are alone', 's36 cg')}${k.t('e', 0, 290, 'process 1 must listen to the stop signal', 's32')}`,
      anim: a => { a.pop('h', 0.4); a.pop('c0', 1.2); a.pop('c1', 1.7); a.pop('p00 p10', 2.8); a.pop('p01 p11', 3.8); a.bump('p01 p11', 4.4, 1.15); a.pop('p02 p12', 5); a.pop('p03 p13', 5.8); a.arr('a0 a1', 6.8, 0.3); a.pop('r0 r1', 7.1); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "Cgroups", h2: "Cgroups: how much a process can use",
      simple: "One flat opens all taps, and nobody else has water. So each flat gets a limit. If you want more water than your limit, the tap simply does not give more.",
      tech: "**Control groups** limit and measure resources. **CPU** limit: the process is **throttled**, so it becomes slow but goes on. **Memory** limit: there is no \"slower\" for memory. If the app goes over it, the kernel **kills** it. This is the famous **OOMKilled**, exit code **137**. Kubernetes uses this for **requests** (what a pod is promised) and **limits** (the maximum). Without limits one container can take the whole machine: the **noisy neighbour** problem.",
      say: "Cgroups limit resources. Over the CPU limit a container is throttled, over the memory limit it is OOM killed with exit code 137. Kubernetes requests and limits build on this.",
      draw: k => `
        ${k.t('h1', -230, -290, 'CPU limit', 's36')}${k.t('h2', 230, -290, 'memory limit', 's36')}
        ${[0, 1].map(i => `<g id="s${k.i}_b${i}" class="pp" opacity="0"><rect x="${-330 + i * 460}" y="-250" width="200" height="300" rx="16" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="5"/></g><g id="s${k.i}_f${i}" opacity="0"><rect class="bx" x="${-326 + i * 460}" y="44" width="192" height="2" rx="8" fill="${i ? k.C.focus : k.C.blue}"/></g>` + k.line('m' + i, -350 + i * 460, -150, -110 + i * 460, -150, k.C.terra, 6, true) + k.t('ml' + i, -95 + i * 460, -140, 'limit', 's28 st ct')).join('')}
        ${k.no('x', 230, -100, 44)}
        ${k.pill('p0', -230, 110, 'slower, but it lives', k.C.lgreen, 32)}${k.pill('p1', 230, 110, 'killed: exit code 137', k.C.lterra, 32)}
        ${k.t('t', 0, 205, 'there is no slow mode for memory', 's32')}${k.t('e', 0, 285, 'no limits? one app can eat the whole server', 's34 ct')}`,
      anim: a => { a.fin('h1 h2', 0.4); a.pop('b0 b1', 0.6, 0.1); a.show('m0 m1', 1.2); a.fin('ml0 ml1', 1.4); a.fin('f0', 1.9, 1); a.grow('f0', 2, { y: -148, height: 194 }, 1.4); a.shake('b0', 3.4); a.pop('p0', 3.8); a.fin('f1', 5, 1); a.grow('f1', 5.1, { y: -170, height: 216 }, 1.4); a.pop('x', 6.6); a.fill('f1', 6.7, 'terra'); a.pop('p1', 7); a.fin('t', 7.9); a.fin('e', 8.9); }
    },
    {
      name: "Layers", h2: "Image layers: share what is the same",
      simple: "Ten cakes with the same base need the base only once. You bake one base and put a different top on each. If only the top changes, you do not bake the base again.",
      tech: "An **image** is a stack of read-only **layers**, one for most steps of the Dockerfile. Layers are shared between images and **cached** in builds. When a container changes a file, the file is first copied into a thin **writable** layer: **copy on write**. That layer dies with the container, so data belongs in a **volume**. Order matters: copy `package.json` and install first, then copy your code. A code change then rebuilds only the last layer. **Multi-stage** builds leave the build tools out of the final image.",
      say: "Images are read-only layers with a writable layer on top, using copy on write. I put rarely changing steps first to use the cache, and a multi-stage build to keep the image small.",
      draw: k => `
        ${['base system', 'node', 'npm install', 'your code'].map((s, i) => k.box('l' + i, -440, 90 - i * 88, 400, 76, k.in(-240, 139 - i * 88, s, 's32'), [k.C.lgreen, k.C.lblue, k.C.lpurple, k.C.lamber][i])).join('')}
        ${k.box('w', -440, -262, 400, 76, k.in(-240, -213, 'writable, for one container', 's28'), k.C.card)}
        ${k.t('ro', 0, 30, 'read only, shared', 's28 st cd')}${k.t('wo', 0, -215, 'gone with the container', 's28 st ct')}
        ${k.pill('c', 230, -120, 'you change one line of code', k.C.focus, 28)}${k.t('c1', 230, -50, 'only this layer is built again', 's28 cg')}
        ${k.pill('v', 230, 100, 'data? use a volume', k.C.lgreen, 30)}
        ${k.t('e', 0, 270, 'steps that rarely change go first', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) a.pop('l' + i, 0.5 + i * 0.8); a.fin('ro', 3.8); a.pop('w', 4.6); a.fin('wo', 5); a.pop('c', 6); a.flash('l3', 6.4, 'terra', 3); a.fin('c1', 6.9); a.pop('v', 7.9); a.fin('e', 8.8); }
    },
    {
      name: "Which one", h2: "VM, container or serverless?",
      simple: "A house for you alone, a flat in a big building, or a hotel room for one night. The more others do for you, the less you control, and the less you worry.",
      tech: "Use a **VM** when you need another operating system, your own kernel, or strong separation between customers. Use **containers** for services that you ship often and scale: the same image runs on your laptop, in the test system and in production. Use **serverless** functions for short, uneven work, where you do not want to run anything. They are often mixed: in the cloud, containers run **inside** VMs. AWS **Lambda** and **Fargate** use tiny VMs called **Firecracker**, which start in a fraction of a second.",
      say: "VMs for strong isolation or a different OS, containers for portable services that scale, and serverless for short, uneven work. In the cloud containers usually run inside VMs.",
      draw: k => [['VM', 'own kernel', 'other OS, strict walls', 'lblue'], ['container', 'shared kernel', 'services you ship often', 'lamber'], ['serverless', 'no server for you', 'short, uneven work', 'lgreen']].map(([n, d, u, c], i) => k.box('b' + i, -450 + i * 305, -270, 285, 250, k.in(-307 + i * 305, -205, n, 's40') + k.in(-307 + i * 305, -145, d, 's28 cd') + k.in(-307 + i * 305, -70, u, 's26'), k.C[c])).join('') +
        k.arrow('a', -420, 60, 420, 60, k.C.ink, 7) + k.t('l', -330, 115, 'more control', 's30') + k.t('r', 330, 115, 'less work for you', 's30') + k.pill('p', 0, 185, 'in the cloud: containers inside VMs', k.C.focus, 32) + k.t('e', 0, 290, 'need another kernel? then it must be a VM', 's34 cg'),
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1.9); a.pop('b2', 3.4); a.arr('a', 4.9, 0.8); a.fin('l', 5); a.fin('r', 5.6); a.pop('p', 6.8); a.fin('e', 8); }
    }
  ],
  qa: [
    ["What is the main difference between a VM and a container?", "A VM has its own kernel. A container is a process that shares the kernel of the host."],
    ["Which two Linux features make a container?", "Namespaces limit what it can see, and cgroups limit how much it can use."],
    ["What does exit code 137 mean?", "The process was killed, most often because it used more memory than its limit (OOMKilled)."],
    ["Why copy package.json before the code in a Dockerfile?", "So the install layer stays in the cache when only the code changes."],
    ["Can a Linux container run directly on Windows?", "No. It needs a Linux kernel, so Docker Desktop runs a small Linux VM."]
  ]
});
