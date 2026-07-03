export function getVideoUrl(groupId: number, video: 'A' | 'B'): string {
  return `/videos/group${groupId}_${video.toLowerCase()}.mp4`;
}
