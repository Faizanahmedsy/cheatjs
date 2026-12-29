import type { PaperFile } from "../../types";

/**
 * Course based level: one quiz per section of the course slides (AWS Certified Solutions Architect Slides v57),
 * in the course's own order and with its own section names. Every question is drawn only from the slide pages
 * of its section, and keeps those page numbers in `pages`. Each import() is its own JS file, downloaded only
 * when a quiz with that section starts.
 */
export interface CourseSection {
  /** Stable forever: saved attempts remember the sections by this id. */
  id: string;
  /** Place in the course, from 1. */
  n: number;
  title: string;
  /** First and last slide page of the section in the course PDF. */
  pages: readonly [number, number];
  file: PaperFile;
}

export const COURSE_SECTIONS: readonly CourseSection[] = [
  { id: "getting-started", n: 1, title: "Getting Started with AWS", pages: [14, 23], file: () => import("./s01-getting-started") },
  { id: "iam", n: 2, title: "AWS Identity & Access Management (IAM)", pages: [24, 40], file: () => import("./s02-iam") },
  { id: "ec2-basics", n: 3, title: "Amazon EC2 \u2013 Basics", pages: [41, 77], file: () => import("./s03-ec2-basics") },
  { id: "ec2-associate", n: 4, title: "Amazon EC2 \u2013 Associate", pages: [78, 93], file: () => import("./s04-ec2-associate") },
  { id: "ec2-storage", n: 5, title: "Amazon EC2 \u2013 Instance Storage", pages: [94, 118], file: () => import("./s05-ec2-storage") },
  { id: "ha-scalability", n: 6, title: "High Availability & Scalability", pages: [119, 160], file: () => import("./s06-ha-scalability") },
  { id: "rds-aurora-elasticache", n: 7, title: "RDS, Aurora & ElastiCache", pages: [161, 193], file: () => import("./s07-rds-aurora-elasticache") },
  { id: "route53", n: 8, title: "Amazon Route 53", pages: [194, 227], file: () => import("./s08-route53") },
  { id: "classic-architecture", n: 9, title: "Classic Solutions Architecture", pages: [228, 267], file: () => import("./s09-classic-architecture") },
  { id: "s3", n: 10, title: "Amazon S3", pages: [268, 293], file: () => import("./s10-s3") },
  { id: "s3-advanced", n: 11, title: "Amazon S3 \u2013 Advanced", pages: [294, 313], file: () => import("./s11-s3-advanced") },
  { id: "s3-security", n: 12, title: "Amazon S3 \u2013 Security", pages: [314, 339], file: () => import("./s12-s3-security") },
  { id: "cloudfront-ga", n: 13, title: "CloudFront & Global Accelerator", pages: [340, 354], file: () => import("./s13-cloudfront-ga") },
  { id: "storage-extras", n: 14, title: "AWS Storage Extras", pages: [355, 379], file: () => import("./s14-storage-extras") },
  { id: "integration-messaging", n: 15, title: "AWS Integration & Messaging", pages: [380, 418], file: () => import("./s15-integration-messaging") },
  { id: "containers", n: 16, title: "Containers on AWS", pages: [419, 445], file: () => import("./s16-containers") },
  { id: "serverless-overview", n: 17, title: "Serverless Overview", pages: [446, 498], file: () => import("./s17-serverless-overview") },
  { id: "serverless-architectures", n: 18, title: "Serverless Architectures", pages: [499, 520], file: () => import("./s18-serverless-architectures") },
  { id: "databases", n: 19, title: "Databases in AWS", pages: [521, 534], file: () => import("./s19-databases") },
  { id: "data-analytics", n: 20, title: "Data & Analytics", pages: [535, 567], file: () => import("./s20-data-analytics") },
  { id: "machine-learning", n: 21, title: "Machine Learning", pages: [568, 582], file: () => import("./s21-machine-learning") },
  { id: "monitoring", n: 22, title: "AWS Monitoring, Audit & Performance", pages: [583, 626], file: () => import("./s22-monitoring") },
  { id: "advanced-identity", n: 23, title: "Advanced Identity in AWS", pages: [627, 655], file: () => import("./s23-advanced-identity") },
  { id: "security-encryption", n: 24, title: "AWS Security & Encryption", pages: [656, 704], file: () => import("./s24-security-encryption") },
  { id: "vpc", n: 25, title: "Amazon VPC", pages: [705, 782], file: () => import("./s25-vpc") },
  { id: "dr-migrations", n: 26, title: "Disaster Recovery & Migrations", pages: [783, 809], file: () => import("./s26-dr-migrations") },
  { id: "more-architecture", n: 27, title: "More Solutions Architecture", pages: [810, 831], file: () => import("./s27-more-architecture") },
  { id: "other-services", n: 28, title: "Other Services", pages: [832, 859], file: () => import("./s28-other-services") },
  { id: "whitepapers", n: 29, title: "White Papers & Architectures", pages: [860, 866], file: () => import("./s29-whitepapers") },
];
