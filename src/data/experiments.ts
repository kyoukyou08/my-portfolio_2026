export type Experiment = {
  slug: string;
  title: string;
  summary: string;
  /** 実験ページの「しくみ」欄に出す箇条書き */
  notes: string[];
  tags: string[];
  date: string;
};

// 新しい実験を追加するときは、ここに1件足して src/app/lab/<slug>/page.tsx を作る
export const experiments: Experiment[] = [
  {
    slug: "contour",
    title: "Contour",
    summary: "ノイズから生まれる等高線。カーソルを近づけると地形が隆起し、クリックすると山が残る。",
    notes: [
      "3次元バリューノイズを重ねた高さ場を、時間軸方向に少しずつ動かしている",
      "マーチングスクエア法で高さ場から等高線を抽出し、Canvas 2D に描画",
      "5本ごとに太い計曲線を引き、地形図の読みやすさを再現",
      "カーソルとクリックの位置にガウス関数の山を足し合わせている",
    ],
    tags: ["Canvas 2D", "Noise", "Marching Squares"],
    date: "2026.12",
  },
  {
    slug: "halftone",
    title: "Halftone",
    summary: "撮った写真を網点に分解する。カーソルで点が逃げ、クリックで波紋が広がる。",
    notes: [
      "写真を縮小して Canvas に描き、セルごとの輝度を読み取って点の半径に変換",
      "カーソルからの距離に応じて点を押し出し、アクセントカラーに染める",
      "クリック位置から広がるリングの内側だけ点を膨らませて波紋を表現",
      "セルの大きさを変えると、写真から図形への抽象度が変わる",
    ],
    tags: ["Canvas 2D", "Image Processing", "Interaction"],
    date: "2026.12",
  },
  {
    slug: "scratch",
    title: "Scratch",
    summary: "写真をこすると、その下から次の写真が現れる。広く削ると次の写真に入れ替わる。",
    notes: [
      "表示中の写真と次の写真を Canvas に切り抜いて用意し、重ねて描いている",
      "こすった量をマス目ごとに記録し、次の写真を透かすマスクに変換",
      "マスクは小さな画像として作り、拡大時の補間で縁をやわらかくぼかしている",
      "次の写真が見えている面積が35%を超えると、フェードしながら次の写真に切り替わる",
    ],
    tags: ["Canvas 2D", "Image Processing", "Pointer Events"],
    date: "2026.12",
  },
];
