
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { goodsAPI } from '../services/api';
import { requireSupabase } from '../config/supabase';

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: 16,
  border: '1px solid #f6c9dc',
  background: '#ffffff',
  color: '#4a3b4f',
  boxSizing: 'border-box',
  fontSize: 14,
};

const labelStyle = {
  display: 'block',
  marginBottom: 7,
  fontSize: 13,
  fontWeight: 600,
  color: '#86607a',
};

// 등록된 굿즈에서 중복 없는 선택지 생성
function getUniqueOptions(items, field) {
  return [...new Set(
    items
      .map((item) => String(item[field] ?? '').trim())
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, 'ko'));
}

export default function CollectionPage() {
  const [goods, setGoods] = useState([]);
  const [imageUrls, setImageUrls] = useState({});

  // 검색 및 필터
  const [search, setSearch] = useState('');
  const [selectedWork, setSelectedWork] = useState('');
  const [selectedCharacter, setSelectedCharacter] = useState('');
  const [selectedType, setSelectedType] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 서버에서 내 굿즈 목록 불러오기
  useEffect(() => {
    let active = true;

    async function loadGoods() {
      setLoading(true);
      setError('');

      try {
        const response = await goodsAPI.getGoods();
        const items = response.data ?? [];

        if (!Array.isArray(items)) {
          throw new Error('굿즈 목록 데이터가 올바르지 않습니다.');
        }

        if (!active) return;

        setGoods(items);

        // 이미지 경로가 있는 굿즈만 처리
        const imageItems = items.filter(
          (item) => item.image_url
        );

        if (imageItems.length === 0) return;

        const supabase = requireSupabase();

        // 비공개 Storage 이미지의 임시 접근 URL 발급
        const results = await Promise.all(
          imageItems.map(async (item) => {
            const { data, error: imageError } =
              await supabase.storage
                .from('goods-images')
                .createSignedUrl(item.image_url, 3600);

            if (imageError) {
              console.error(
                `굿즈 ${item.id} 이미지 불러오기 실패:`,
                imageError
              );

              return [item.id, null];
            }

            return [item.id, data.signedUrl];
          })
        );

        if (active) {
          setImageUrls(Object.fromEntries(results));
        }
      } catch (err) {
        if (active) {
          setError(
            err.userMessage ||
            err.message ||
            '굿즈 목록을 불러오지 못했습니다.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGoods();

    return () => {
      active = false;
    };
  }, []);

  // 작품명 필터 선택지
  const workOptions = useMemo(
    () => getUniqueOptions(goods, 'work_name'),
    [goods]
  );

  // 캐릭터명 필터 선택지
  const characterOptions = useMemo(
    () => getUniqueOptions(goods, 'character_name'),
    [goods]
  );

  // 굿즈 종류 필터 선택지
  const typeOptions = useMemo(
    () => getUniqueOptions(goods, 'goods_type'),
    [goods]
  );

  // 검색 + 작품명 + 캐릭터명 + 종류 조건 동시 적용
  const filteredGoods = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return goods.filter((item) => {
      const workName = String(
        item.work_name ?? ''
      ).trim();

      const characterName = String(
        item.character_name ?? ''
      ).trim();

      const goodsType = String(
        item.goods_type ?? ''
      ).trim();

      // 검색창: 작품명, 캐릭터명, 굿즈 종류 통합 검색
      const matchesSearch = [
        workName,
        characterName,
        goodsType,
        String(item.product_name || ""),
        String(item.series_name || ""),
        String(item.storage_location || ""),
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      );

      // 작품명 필터
      const matchesWork =
        !selectedWork || workName === selectedWork;

      // 캐릭터명 필터
      const matchesCharacter =
        !selectedCharacter ||
        characterName === selectedCharacter;

      // 굿즈 종류 필터
      const matchesType =
        !selectedType || goodsType === selectedType;

      return (
        matchesSearch &&
        matchesWork &&
        matchesCharacter &&
        matchesType
      );
    });
  }, [
    goods,
    search,
    selectedWork,
    selectedCharacter,
    selectedType,
  ]);

  // 필터 전체 초기화
  const resetFilters = () => {
    setSearch('');
    setSelectedWork('');
    setSelectedCharacter('');
    setSelectedType('');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedWork !== '' ||
    selectedCharacter !== '' ||
    selectedType !== '';

  return (
    <div
      style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '32px 20px',
        color: '#4a3b4f',
      }}
    >
      <span className="page-eyebrow">✨ My Collection</span>

      <h2 style={{ marginBottom: 8, fontSize: 30 }}>
        내 컬렉션 상자💗
      </h2>

      <p style={{ color: '#8f7896' }}>
        지금까지 모은 굿즈{' '}
        <strong style={{ color: '#d6457a' }}>{goods.reduce((sum,g)=>sum+Number(g.quantity||1),0)}개</strong>
        {goods.length > 0 ? ' · 굿즈를 모아봐요 💖 ' : ''}
      </p>

      {/* 검색 및 필터 영역 */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.85)',
          border: '2px solid #ffe3ef',
          boxShadow: '0 6px 18px rgba(214, 69, 122, 0.1)',
          padding: 20,
          borderRadius: 24,
          margin: '24px 0',
        }}
      >
        {/* 검색창 */}
        <div style={{ marginBottom: 18 }}>
          <label
            htmlFor="goods-search"
            style={labelStyle}
          >
            🔍 굿즈 검색
          </label>

          <input
            id="goods-search"
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="작품명, 캐릭터명, 굿즈 종류 검색"
            style={inputStyle}
          />
        </div>

        {/* 자동 생성되는 필터 3개 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
          }}
        >
          {/* 작품명 */}
          <div>
            <label
              htmlFor="work-filter"
              style={labelStyle}
            >
              📚 작품명
            </label>

            <select
              id="work-filter"
              value={selectedWork}
              onChange={(event) =>
                setSelectedWork(event.target.value)
              }
              style={inputStyle}
            >
              <option value="">전체 작품</option>

              {workOptions.map((work) => (
                <option key={work} value={work}>
                  {work}
                </option>
              ))}
            </select>
          </div>

          {/* 캐릭터명 */}
          <div>
            <label
              htmlFor="character-filter"
              style={labelStyle}
            >
              🐣 캐릭터명
            </label>

            <select
              id="character-filter"
              value={selectedCharacter}
              onChange={(event) =>
                setSelectedCharacter(event.target.value)
              }
              style={inputStyle}
            >
              <option value="">전체 캐릭터</option>

              {characterOptions.map((character) => (
                <option
                  key={character}
                  value={character}
                >
                  {character}
                </option>
              ))}
            </select>
          </div>

          {/* 굿즈 종류 */}
          <div>
            <label
              htmlFor="type-filter"
              style={labelStyle}
            >
              🎁 굿즈 종류
            </label>

            <select
              id="type-filter"
              value={selectedType}
              onChange={(event) =>
                setSelectedType(event.target.value)
              }
              style={inputStyle}
            >
              <option value="">전체 종류</option>

              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 검색 결과 수 + 필터 초기화 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginTop: 18,
          }}
        >
          <span
            role="status"
            style={{
              fontSize: 14,
              color: '#86607a',
            }}
          >
            찾은 굿즈 {filteredGoods.length}개 ✨
          </span>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            style={{
              padding: '9px 14px',
              border: '1px solid #f6c9dc',
              borderRadius: 999,
              background: '#ffffff',
              color: '#d6457a',
              cursor: hasActiveFilters
                ? 'pointer'
                : 'not-allowed',
              opacity: hasActiveFilters ? 1 : 0.5,
              fontWeight: 600,
            }}
          >
            ↺ 필터 초기화
          </button>
        </div>
      </div>

      {/* 로딩 안내 */}
      {loading && (
        <p style={{ textAlign: 'center', padding: 40, color: '#8f7896' }}>
          <span className="float" style={{ fontSize: 36 }}>🐰</span>
          <br />
          컬렉션 상자를 여는 중이에요...
        </p>
      )}

      {/* 오류 안내 */}
      {error && (
        <p role="alert" style={{ color: '#ba3333' }}>
          {error}
        </p>
      )}

      {/* 굿즈가 없을 때 */}
      {!loading && !error && goods.length === 0 && (
        <div
          style={{
            padding: 48,
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '2px dashed #f6c9dc',
            borderRadius: 28,
          }}
        >
          <div className="float" style={{ fontSize: 56, marginBottom: 8 }}>🧸</div>
          <h3>아직 등록한 굿즈가 없어요.</h3>

          <p>
            첫 번째 굿즈를 등록해 컬렉션을 시작해 보세요!
          </p>

          <Link
            to="/add-goods"
            style={{
              display: 'inline-block',
              marginTop: 10,
              padding: '12px 22px',
              background: '#ff6f9f',
              color: '#ffffff',
              borderRadius: 999,
              textDecoration: 'none',
              fontFamily: "'Jua', sans-serif",
              boxShadow: '0 6px 14px rgba(255, 111, 159, 0.35)',
            }}
          >
            + 첫 굿즈 등록하기
          </Link>
        </div>
      )}

      {/* 필터 검색 결과가 없을 때 */}
      {!loading &&
        !error &&
        goods.length > 0 &&
        filteredGoods.length === 0 && (
          <div
            style={{
              padding: 30,
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.85)',
              border: '2px dashed #f6c9dc',
              borderRadius: 24,
            }}
          >
            <p style={{ marginBottom: 12 }}>
              🥲 조건에 맞는 굿즈가 없어요.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              style={{
                padding: '10px 16px',
                border: 'none',
                borderRadius: 999,
                background: '#ff6f9f',
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              전체 굿즈 보기
            </button>
          </div>
        )}

      {/* 굿즈 카드 */}
      {!loading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 20,
          }}
        >
          {filteredGoods.map((item) => (
            <article key={item.id} className="goods-card">
              {/* 굿즈 이미지 */}
              <div className="goods-card__thumb">
                {imageUrls[item.id] ? (
                  <img
                    src={imageUrls[item.id]}
                    alt={`${item.character_name} 굿즈 사진`}
                  />
                ) : (
                  <span
                    role="img"
                    aria-label="등록된 사진 없음"
                    style={{ fontSize: 52 }}
                  >
                    🎁
                  </span>
                )}
              </div>

              {/* 굿즈 종류 뱃지 */}
              <span className="goods-card__type">
                {item.goods_type}
              </span>

              {/* 캐릭터 이름 */}
              <h3 className="goods-card__name">
                <Link to={`/goods/${item.id}`}>
                  {item.character_name}
                </Link>
              </h3>

              {/* 작품명 · 구매처 */}
              <div className="chip-row">
                <span className="chip chip--lavender">
                  📚 {item.work_name}<br/>{item.product_name || ""} {item.series_name || ""} · {item.quantity || 1}개
                </span>
                <span className="chip chip--mint">
                  🛍️ {item.purchase_place}
                </span>
              </div>

              {/* 가격 · 구매일 */}
              <div className="goods-card__meta">
                <span className="goods-card__price">
                  {Number(item.purchase_price).toLocaleString()}원
                </span>
                <span>📅 {item.purchase_date}</span>
              </div>

              <Link
                to={`/goods/${item.id}`}
                className="goods-card__more"
                aria-label={`${item.character_name} ${item.goods_type} 상세 보기`}
              >
                자세히 보기 ♡
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
