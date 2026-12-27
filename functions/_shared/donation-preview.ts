/**
 * Link-preview tags for the donation page.
 *
 * KakaoTalk, iMessage, Slack, and Facebook read only the static HTML, so the
 * campaign title and image are written into index.html here instead of by
 * React Helmet on the client.
 */
declare const HTMLRewriter: {
  new (): {
    on(selector: string, handlers: { element(el: any): void }): any;
    transform(response: Response): Response;
  };
};

const TITLE = "Help launch Wordshiper";
const DESCRIPTION =
  "Help build Wordshiper, an app to remember one Bible verse a day, pray with it, and share it. Proposed 12-month development goal: $70,000. One verse a day. A life of worship.";
const IMAGE_PATH = "/campaign/en/hero.jpg";
const IMAGE_ALT = "Help build Wordshiper. One verse a day. A life of worship.";

export async function donationPreview(context: {
  request: Request;
  next: () => Promise<Response>;
}): Promise<Response> {
  const response = await context.next();
  if (!(response.headers.get("content-type") || "").includes("text/html")) {
    return response;
  }

  const url = new URL(context.request.url);
  const image = `${url.origin}${IMAGE_PATH}`;
  const pageUrl = `${url.origin}/donation`;

  const set = (content: string) => ({
    element(el: any) {
      el.setAttribute("content", content);
    },
  });

  return new HTMLRewriter()
    .on("title", {
      element(el: any) {
        el.setInnerContent("Wordshiper");
      },
    })
    .on('meta[name="description"]', set(DESCRIPTION))
    .on('meta[property="og:title"]', set(TITLE))
    .on('meta[property="og:description"]', set(DESCRIPTION))
    .on('meta[property="og:image"]', set(image))
    .on('meta[property="og:image:width"]', set("1200"))
    .on('meta[property="og:image:height"]', set("630"))
    .on('meta[property="og:image:alt"]', set(IMAGE_ALT))
    .on('meta[name="twitter:card"]', set("summary_large_image"))
    .on('meta[name="twitter:image"]', set(image))
    .on("head", {
      element(el: any) {
        el.append(
          `<meta property="og:url" content="${pageUrl}" />` +
            `<meta name="twitter:title" content="${TITLE}" />` +
            `<meta name="twitter:description" content="${DESCRIPTION}" />`,
          { html: true },
        );
      },
    })
    .transform(response);
}
