# Follow That Dollar: everything to create the channel

Copy the text in the boxes as it is. Files are in `channels/follow-that-dollar/assets/`.

## 1. Create the channel

1. Sign in to YouTube with the Google account you use for your channels.
2. Open https://www.youtube.com/channel_switcher → **Create a channel**. This makes a separate channel on the same sign-in, so it does not touch your other channels. (YouTube renames its menus often; if the button is not there, search YouTube Help for "create a new channel".)
3. Name and handle:

| Field | Value |
|---|---|
| Channel name | `Follow That Dollar` |
| Handle | `@followthatdollar` |

The handle was free on YouTube and on TikTok when checked on November 22, 2026. Instagram could not be checked (it shows a sign-in page). If it is gone on any of the three, use the same spare on all of them: `@followthebuck`, then `@thedollargoes`.

## 2. Pictures (YouTube Studio → Customization → Branding)

| What | File | Notes |
|---|---|---|
| Profile picture | `profile-1-face-gold.png` | Recommended: the gold disc stands out on YouTube's dark and light pages and stays readable at comment size. Alternatives: `profile-2-face-vault.png`, `profile-3-running-vault.png`. Compare them in `profile-options.png`. |
| Banner | `banner.png` | 2560 x 1440. The name and tagline sit in the area every device shows (`banner-preview-safe-areas.png` shows the crops). |
| Video watermark | `watermark.png` | 150 x 150. Display time: entire video. Shown on long videos only. |

## 3. Basic info (YouTube Studio → Customization → Basic info)

**Description**

```
Every price hides a story.

Follow That Dollar takes one thing you already know (a $1.50 hot dog, a movie ticket, a lottery jackpot, a famous deal) and follows the money to where it really ends up.

Short animated stories about business, brands, deals, schemes and money. Every number is checked against its source. Stories, not financial advice.

Original animation, narrated with an AI voice.
```

The last line is optional. I recommend keeping it: viewers are hostile to AI video that hides what it is, and saying so costs nothing in reach.

**Links** (add after the accounts in step 6 exist)

| Title | URL |
|---|---|
| TikTok | `https://www.tiktok.com/@followthatdollar` |
| Instagram | `https://www.instagram.com/followthatdollar` |

**Contact info:** the email you want sponsors to write to.

## 4. Settings (YouTube Studio → Settings)

| Where | Setting | Value |
|---|---|---|
| Channel → Basic info | Country of residence | The country you live in |
| Channel → Basic info | Keywords | The line below |
| Channel → Advanced settings | Audience | No, set this channel as not made for kids |
| Channel → Feature eligibility | Intermediate features | Verify with your phone number (needed for custom thumbnails and long videos) |
| Upload defaults → Basic info | Tags | `business, money, finance, economics` |
| Upload defaults → Advanced settings | Category | Education |
| Upload defaults → Advanced settings | Video language | English (United States) |

**Keywords**

```
business, money, finance, economics, "business stories", "money explained", "business explained", "how companies make money", "where the money goes", "follow the money", "brand history", "company history", "business facts", "money facts", "famous deals", "business mistakes", scams, pricing, "animated business", "business shorts"
```

## 5. Playlists (one per series; create them when the first video of each is posted)

| Playlist title | Description |
|---|---|
| The Real Business | What famous companies actually earn their money from. |
| Where Your Money Goes | Who gets each cent of the price you pay. |
| The Deal | One decision, one price, and what it turned into. |
| The Scheme | Scams, loopholes and blunders, with the exact amount. |
| To Scale | How big the number really is. |

## 6. TikTok and Instagram (optional, can wait)

YouTube is all that is needed to start. The publishing workflow can also post each video to Instagram Reels and send it to TikTok as a draft; a platform that is not connected is simply skipped. If you want them later, create both with the same handle and the same profile picture.

| | TikTok | Instagram |
|---|---|---|
| Username | `followthatdollar` | `followthatdollar` |
| Name | `Follow That Dollar` | `Follow That Dollar` |
| Account type | Personal is fine | Professional (Creator), category Education |

**TikTok bio** (80 characters maximum)

```
Where the money really goes. Animated business stories, numbers checked.
```

**Instagram bio** (150 characters maximum)

```
Where the money really goes.
One price. One number that doesn't add up.
Animated business stories, every number checked.
```

## 7. Connect publishing (so videos post themselves)

Follow "One-time setup for this channel" in `publish/README.md`: the GitHub token, the YouTube sign-in for **this** channel, Instagram, TikTok. Then run **Actions → Publish videos → Run workflow → mode: verify** and tell Claude the three account ids it prints (or paste them into `publish/config.json`). Keys go only into the repository's GitHub secrets, never into chat or a file.

## 8. Still to decide

- **The voice.** The same ElevenLabs voice as another channel, or a new one. Auditioning new voices spends credits, so Claude will ask first.

## 9. Text for each video

Every video's title, description, tags and captions are written into `videos/<slug>/post.json` when the video is made, and posted by the publishing workflow. Standing hashtags: `#business #money #finance` plus one or two for the topic.
