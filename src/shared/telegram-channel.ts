export const telegramChannel = "tanya_strelchuk_blog_ekb";
export const telegramChannelUrl = `https://t.me/${telegramChannel}`;

// Older imports use the previous public address. The catalogue joins by URL.
export function currentTelegramPostLink(link: string): string {
  return link.replace(
    /^https:\/\/t\.me\/tanya_strelchuk_blog\/(?=\d+(?:[/?#]|$))/i,
    `${telegramChannelUrl}/`,
  );
}
