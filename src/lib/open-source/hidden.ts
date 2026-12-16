import { openSource } from "@/content/open-source";

type Repo = { nameWithOwner: string; owner: { login: string } };

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Whether a repository is left off the page: Karthik's own, chosen by hand, or an "awesome" list. */
export const hiddenRepo = (repo: Repo) => {
  const name = repo.nameWithOwner.split("/")[1] ?? "";
  return (
    openSource.hiddenOwners.some((owner) => same(owner, repo.owner.login)) ||
    openSource.hiddenRepos.some((hidden) => same(hidden, repo.nameWithOwner)) ||
    openSource.hiddenRepoPatterns.some((pattern) => pattern.test(name))
  );
};

/** Whether a pull request or report is left off the page, by its repository or on its own. */
export const hiddenItem = (item: { url: string; repository: Repo }) =>
  hiddenRepo(item.repository) || openSource.hiddenItems.some((url) => same(url, item.url));
