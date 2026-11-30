#!/usr/bin/env node
/**
 * build.js — 페이지를 추가하거나 고친 뒤 돌리는 명령 하나.
 *   node build.js
 * ① search-index.json(사이트 검색 색인)  ② archive.md · llms.txt(공개용 아카이브)
 * 둘 다 수동 생성이고, 빠뜨려도 에러가 안 나서 알아채기 어렵다. 그래서 한 명령으로 묶었다.
 */
require("./build-search-index.js");
require("./build-archive.js");
