// ブログ記事の OG 画像（サマリー画像）をビルド時に生成する。
// 背景: src/img/fv.png の一部を切り抜き / 文字: satori で SVG 化 → sharp で合成して JPEG にする。
// （背景のざらついた質感で PNG だと 1 枚 900KB 程度になるため JPEG）
import { readFile } from "node:fs/promises";
import path from "node:path";
import satori from "satori";
import sharp from "sharp";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** fv.png（1920×1080）から切り抜く位置。等倍で OG_WIDTH × OG_HEIGHT を切り出す */
const CROP = { left: 300, top: 0 };

const PADDING_X = 56;
const PADDING_TOP = 48;
/** 右上の象・傘のイラストに文字がかからない幅 */
const TEXT_MAX_WIDTH = 840;

// ビルド中に何度も読まないよう、最初の 1 回だけ読み込む
let assets: Promise<{ font: Buffer; background: Buffer }> | undefined;

function loadAssets() {
  assets ??= (async () => {
    const root = process.cwd();
    const [font, background] = await Promise.all([
      readFile(path.join(root, "src/assets/MOBO-Bold.otf")),
      sharp(path.join(root, "src/img/fv.png"))
        .extract({ ...CROP, width: OG_WIDTH, height: OG_HEIGHT })
        .png()
        .toBuffer(),
    ]);
    return { font, background };
  })();
  return assets;
}

/** タイトルの長さに応じて文字サイズを下げる */
function fontSizeFor(title: string): number {
  const length = [...title].length;
  if (length <= 14) return 64;
  if (length <= 28) return 56;
  return 48;
}

export async function renderOgImage(title: string): Promise<Buffer> {
  const { font, background } = await loadAssets();

  const svg = await satori(
    {
      type: "div",
      key: null,
      props: {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          padding: `${PADDING_TOP}px ${PADDING_X}px`,
        },
        children: {
          type: "div",
          key: null,
          props: {
            style: {
              maxWidth: TEXT_MAX_WIDTH,
              fontFamily: "MOBO",
              fontWeight: 700,
              fontSize: fontSizeFor(title),
              lineHeight: 1.3,
              color: "#0c0c0c",
              // 3 行を超えたら省略
              display: "block",
              lineClamp: 3,
            },
            children: title,
          },
        },
      },
    },
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fonts: [{ name: "MOBO", data: font, weight: 700, style: "normal" }],
    },
  );

  return sharp(background)
    .composite([{ input: Buffer.from(svg) }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}
