import React, { useState } from "react";

const Slideshow: React.FC = () => {
  // 商品画像URL配列
  const [images, setImages] = useState<string[]>([]);
  const [index, setIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const nextSlide = () => {
    if (!images.length) return;
    setIndex((index + 1) % images.length);
  };

  const prevSlide = () => {
    if (!images.length) return;
    setIndex((index - 1 + images.length) % images.length);
  };

  const handleThumbnailClick = (i: number) => {
    if (!images.length) return;
    setIndex(i);
  };

  if (loading) return <p>読み込み中...</p>;

  return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // width: "60vw",              
          // maxWidth: "1200px",      
          // minWidth: "780px",
          // minHeight: "calc(100vh - 140px)",
          // borderRight: "2px solid black",
          // color: "black",
          // position: "fixed",
          // top: "140px",
          // left: "0",
          // zIndex: "700",
        }}
      >
        {/* 左側：サムネイル一覧 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginRight: "20px",
          }}
        >
          {(images.length ? images : Array.from({ length: 5 })).map(
            (img, i) => (
              <div
                key={i}
                onClick={() => handleThumbnailClick(i)}
                style={{
                  width: "60px",
                  height: "60px",
                  border:
                    i === index ? "2px solid #000" : "1px solid #ccc",
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: images.length ? "pointer" : "default",
                }}
              >
                {images.length > 0 && (
                  <img
                    src={img}
                    alt={`thumb-${i}`}
                    style={{
                      width: "90%",
                      height: "90%",
                      objectFit: "contain",
                    }}
                  />
                )}
              </div>
            )
          )}
        </div>

        {/* 左矢印 */}
        <button
          onClick={prevSlide}
          disabled={!images.length}
          style={{
            background: "none",
            border: "none",
            fontSize: "32px",
            cursor: images.length ? "pointer" : "default",
            marginRight: "10px",
          }}
        >
          ◀
        </button>

        {/* 中央のメイン画像 */}
        <div
          style={{
            width: "500px",
            height: "500px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #ccc", // ✅ 枠線のみ
            borderRadius: "8px",
          }}
        >
          {images.length > 0 && (
            <img
              src={images[index]}
              alt={`main-${index}`}
              style={{
                width: "90%",
                height: "90%",
                objectFit: "contain",
              }}
            />
          )}
        </div>

        {/* 右矢印 */}
        <button
          onClick={nextSlide}
          disabled={!images.length}
          style={{
            background: "none",
            border: "none",
            fontSize: "32px",
            cursor: images.length ? "pointer" : "default",
            marginLeft: "10px",
          }}
        >
          ▶
        </button>
      

      {images.length === 0 && (
          <p
            style={{
              marginTop: "15px",
              textAlign: "center",
              color: "#666",
            }}
          >
            画像が見つかりませんでした。
          </p>
      )}
      </div>
  );
};

export default Slideshow;
