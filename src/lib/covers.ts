import type { SaveGame } from '../types';

export const covers = [
  { id: 'star', title: '翻页入梦', match: /星|梦|魔法|穿越/ },
  { id: 'crane', title: '云山鹤影', match: /山|仙|江湖|武侠|修真|修炼/ },
  { id: 'tram', title: '暮色电车', match: /港|都市|车站|香江|豪门|职场/ },
  { id: 'magnolia', title: '玉兰花信', match: /花|蔷薇|宫廷|后宫|宅斗/ },
  { id: 'moon', title: '海上明月', match: /月|潮|海|航|渡轮/ },
  { id: 'theatre', title: '丝绒剧场', match: /剧|舞|娱乐圈|偶像|演员/ },
  { id: 'rain', title: '巷雨', match: /雨|长安|江南|古代|古风/ },
  { id: 'lemon', title: '柠檬海岸', match: /夏|岛|校园|青春/ },
  { id: 'clock', title: '时间之隙', match: /时间|时光|重生|循环|无限/ },
  { id: 'deer', title: '极光森林', match: /鹿|森林|冬|雪|末世/ },
  { id: 'piano', title: '落日琴声', match: /琴|乐队|歌|恋|音乐/ },
  { id: 'whale', title: '云端之鲸', match: /鲸|云|天空|飞行/ },
];

export function pickCover(title: string, pool = covers) {
  const match = pool.find(c => c.match.test(title));
  if (match) return match.id;
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length].id;
}

// Older backups have no artwork. Assign by creation order, never reading order.
export function assignMissingCovers(saves: SaveGame[]) {
  const counts = new Map(covers.map(c => [c.id, 0]));
  const missing: SaveGame[] = [];
  for (const save of saves) {
    const id = save.coverId;
    if (id && counts.has(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
    else missing.push(save);
  }
  for (const save of missing.sort((a, b) => a.createdAt - b.createdAt)) {
    // Keep rotating the art even if the shelf has more books than covers.
    const min = Math.min(...counts.values());
    const pool = covers.filter(c => counts.get(c.id) === min);
    save.coverId = pickCover(`${save.name} ${save.packTitle}`, pool);
    counts.set(save.coverId, min + 1);
  }
}
