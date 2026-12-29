const knex = require('../db');

// 上傳的頭像以 base64 整張存在 AvatarUrl，列表查詢只需要知道「是不是上傳的圖」。
// 這裡只回傳 'data:image/' 前綴，避免每次查詢都把整張圖從資料庫傳出來。
// 圖片本體由 GET /api/user/avatar/:id 提供。
const avatarRefSelect = (alias = 'AvatarUrl') => knex.raw(
    `CASE WHEN "Users"."AvatarUrl" LIKE 'data:image/%' THEN 'data:image/' ELSE "Users"."AvatarUrl" END as ??`,
    [alias]
);

module.exports = { avatarRefSelect };
