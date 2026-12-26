# Kalantra SEO checklist

Things that need an account or access outside this project. Nothing here has been done yet.

## 1. Google Search Console (most important)
1. Open https://search.google.com/search-console and add the property `https://www.kalantra.com` (URL prefix type).
2. Choose the "HTML tag" verification method. Copy the tag and paste it into `index.html` where the commented `google-site-verification` line is. Deploy, then click Verify.
3. Open Sitemaps and submit `sitemap.xml`.
4. Open URL Inspection, enter `https://www.kalantra.com/` and click Request Indexing.
5. Check back in a few days. Indexing is up to Google and can take days or weeks.

## 2. Google Analytics (optional)
Create a GA4 property, copy the Measurement ID (looks like `G-XXXXXXXXXX`), and enable the commented snippet in the `<head>` of `index.html` with that ID.

## 3. Hosting checks
- Make sure `https://www.kalantra.com/robots.txt` and `https://www.kalantra.com/sitemap.xml` open in a browser after deploy.
- Pick one main address (`www.kalantra.com`) and redirect `kalantra.com` to it. This is a setting at the domain or hosting provider.
- Force HTTPS in the hosting settings.
- Enable compression (gzip or brotli) and long cache times for `/assets/`. Most hosts do this by default.

## 4. Social previews
After deploy, test the link in the Facebook Sharing Debugger and the LinkedIn Post Inspector. Social apps cache previews, so use those tools to refresh.

## 5. Blog (Insights)
`/insights/` is set to `noindex` because it has no articles yet. When the first real article is ready:
1. Copy `docs/ARTICLE-TEMPLATE.html` to `insights/your-article-slug/index.html` and fill it in.
2. Change the robots tag on `insights/index.html` to `index, follow`.
3. Add the article and `/insights/` to `sitemap.xml`.
4. Link the article from the matching category on the Insights page.
Write original articles only. Do not copy text from other sites.

## 6. Ongoing
- Add real links to Kalantra from LinkedIn, X, YouTube and any directories. These "backlinks" matter a lot for ranking.
- Add the social profile links to `sameAs` in the Organization JSON-LD in `index.html` once the profiles exist.
- When the launch date is announced, update the FAQ answer in both the page and the FAQ JSON-LD.
- Update the `lastmod` date in `sitemap.xml` after meaningful changes.
