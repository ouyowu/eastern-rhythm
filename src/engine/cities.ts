// Starter list for the birth-place picker. Longitude to 0.1° is enough (0.1° = 24 s of solar time).
// Replace with a geocoder once users ask for towns that are not here.
export interface City {
  id: string;
  zhHant: string;
  zhHans: string;
  en: string;
  timeZone: string;
  longitude: number;
}

export const CITIES: City[] = [
  { id: "taipei", zhHant: "台北", zhHans: "台北", en: "Taipei", timeZone: "Asia/Taipei", longitude: 121.5 },
  { id: "taichung", zhHant: "台中", zhHans: "台中", en: "Taichung", timeZone: "Asia/Taipei", longitude: 120.7 },
  { id: "kaohsiung", zhHant: "高雄", zhHans: "高雄", en: "Kaohsiung", timeZone: "Asia/Taipei", longitude: 120.3 },
  { id: "hongkong", zhHant: "香港", zhHans: "香港", en: "Hong Kong", timeZone: "Asia/Hong_Kong", longitude: 114.2 },
  { id: "macau", zhHant: "澳門", zhHans: "澳门", en: "Macau", timeZone: "Asia/Macau", longitude: 113.5 },
  { id: "singapore", zhHant: "新加坡", zhHans: "新加坡", en: "Singapore", timeZone: "Asia/Singapore", longitude: 103.8 },
  { id: "kualalumpur", zhHant: "吉隆坡", zhHans: "吉隆坡", en: "Kuala Lumpur", timeZone: "Asia/Kuala_Lumpur", longitude: 101.7 },
  { id: "penang", zhHant: "檳城", zhHans: "槟城", en: "Penang", timeZone: "Asia/Kuala_Lumpur", longitude: 100.3 },
  { id: "bangkok", zhHant: "曼谷", zhHans: "曼谷", en: "Bangkok", timeZone: "Asia/Bangkok", longitude: 100.5 },
  { id: "beijing", zhHant: "北京", zhHans: "北京", en: "Beijing", timeZone: "Asia/Shanghai", longitude: 116.4 },
  { id: "shanghai", zhHant: "上海", zhHans: "上海", en: "Shanghai", timeZone: "Asia/Shanghai", longitude: 121.5 },
  { id: "guangzhou", zhHant: "廣州", zhHans: "广州", en: "Guangzhou", timeZone: "Asia/Shanghai", longitude: 113.3 },
  { id: "chengdu", zhHant: "成都", zhHans: "成都", en: "Chengdu", timeZone: "Asia/Shanghai", longitude: 104.1 },
  { id: "urumqi", zhHant: "烏魯木齊", zhHans: "乌鲁木齐", en: "Ürümqi", timeZone: "Asia/Shanghai", longitude: 87.6 },
  { id: "tokyo", zhHant: "東京", zhHans: "东京", en: "Tokyo", timeZone: "Asia/Tokyo", longitude: 139.7 },
  { id: "sydney", zhHant: "雪梨", zhHans: "悉尼", en: "Sydney", timeZone: "Australia/Sydney", longitude: 151.2 },
  { id: "melbourne", zhHant: "墨爾本", zhHans: "墨尔本", en: "Melbourne", timeZone: "Australia/Melbourne", longitude: 145.0 },
  { id: "auckland", zhHant: "奧克蘭", zhHans: "奥克兰", en: "Auckland", timeZone: "Pacific/Auckland", longitude: 174.8 },
  { id: "vancouver", zhHant: "溫哥華", zhHans: "温哥华", en: "Vancouver", timeZone: "America/Vancouver", longitude: -123.1 },
  { id: "toronto", zhHant: "多倫多", zhHans: "多伦多", en: "Toronto", timeZone: "America/Toronto", longitude: -79.4 },
  { id: "sanfrancisco", zhHant: "舊金山", zhHans: "旧金山", en: "San Francisco", timeZone: "America/Los_Angeles", longitude: -122.4 },
  { id: "losangeles", zhHant: "洛杉磯", zhHans: "洛杉矶", en: "Los Angeles", timeZone: "America/Los_Angeles", longitude: -118.2 },
  { id: "newyork", zhHant: "紐約", zhHans: "纽约", en: "New York", timeZone: "America/New_York", longitude: -74.0 },
  { id: "london", zhHant: "倫敦", zhHans: "伦敦", en: "London", timeZone: "Europe/London", longitude: -0.1 },
];
