import { buildBlogHubPages } from './hubs.mjs';

const ALL_CLUSTER_ARTICLES = [];

export const BLOG_PAGES = [
  ...buildBlogHubPages(ALL_CLUSTER_ARTICLES),
  ...ALL_CLUSTER_ARTICLES,
];
