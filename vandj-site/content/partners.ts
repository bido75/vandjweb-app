// Recommended partner providers, shown with an affiliate disclosure.
// Only partners with a real referral URL are displayed. Add others (IONOS, Whois.com, ...) by
// filling in their referral link. Do not list partner prices; they change without notice.

export type Partner = {
  id: string;
  name: string;
  bestFor: string;
  description: string;
  url: string; // referral link
};

export const partners: Partner[] = [
  {
    id: "interserver",
    name: "InterServer",
    bestFor: "Independent hosting and server options",
    description: "A hosting provider with website hosting and server options for customers who want an alternative platform.",
    url: "https://www.interserver.net/r/1084533",
  },
  {
    id: "railway",
    name: "Railway",
    bestFor: "Deploying developer applications",
    description: "A developer-focused platform for deploying web services, workers and databases from a connected code repository.",
    url: "https://railway.com?referralCode=l7Mu7t",
  },
  {
    id: "ifastnet",
    name: "iFastNet",
    bestFor: "A different hosting platform",
    description: "A hosting provider we partner with, offering its own range of shared and premium hosting plans. A good alternative if you would prefer a platform other than ours.",
    url: "https://ifastnet.com/portal/aff.php?aff=25750",
  },
  // { id: "ionos", name: "IONOS", bestFor: "A large, well-known provider", description: "...", url: "[[REFERRAL URL]]" },
];

export const affiliateDisclosure =
  "We may earn a commission if you sign up through these links, at no extra cost to you. We only list providers we are comfortable recommending.";
