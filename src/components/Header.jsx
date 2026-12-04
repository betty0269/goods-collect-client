
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from '@emotion/styled';
import {
  FaThLarge,
  FaPlus,
  FaChartPie,
  FaSignInAlt,
  FaUserPlus,
  FaSignOutAlt,
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

// 헤더 전체
const HeaderContainer = styled.header`
  position: relative;
  overflow: hidden;
  background: linear-gradient(120deg, #ffd6e7 0%, #ffe9f2 45%, #e7dbff 100%);
  color: #d6457a;
  padding: 22px 24px 20px;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  box-shadow: 0 6px 20px rgba(214, 69, 122, 0.15);

  /* 반짝이 장식 */
  &::before,
  &::after {
    position: absolute;
    font-size: 22px;
    opacity: 0.75;
    pointer-events: none;
    animation: twinkle 2.6s ease-in-out infinite;
  }

  @keyframes twinkle {
    0%, 100% { transform: scale(1); opacity: 0.75; }
    50% { transform: scale(1.25); opacity: 1; }
  }
`;

// 헤더 내부
const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

// 사이트 제목
const Title = styled(Link)`
  display: block;
  margin: 0 0 4px;
  text-align: center;
  font-family: 'Jua', sans-serif;
  font-size: 34px;
  color: #d6457a;
  text-decoration: none;
  text-shadow: 2px 2px 0 #ffffff;

  &:hover {
    color: #d6457a;
  }

  @media (max-width: 768px) {
    font-size: 27px;
  }
`;

// 부제목
const Subtitle = styled.p`
  margin: 0 0 18px;
  text-align: center;
  font-size: 14px;
  color: #a1708a;
`;

// 메뉴와 사용자 정보
const NavContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: center;
  }
`;

// 메뉴
const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
`;

// 사용자 영역
const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
`;

// 메뉴 링크 (말랑한 알약 버튼)
const NavLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  border: 2px solid #ffffff;
  color: #b0476f;
  text-decoration: none;
  font-family: 'Jua', sans-serif;
  font-size: 15px;
  transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    background: #ffffff;
    color: #d6457a;
    transform: translateY(-2px);
    box-shadow: 0 6px 14px rgba(214, 69, 122, 0.18);
  }

  &.active {
    background: #ff6f9f;
    border-color: #ff6f9f;
    color: #ffffff;
    box-shadow: 0 6px 14px rgba(255, 111, 159, 0.35);
  }
`;

// 사용자 이름
const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.55);
  border-radius: 999px;
  font-size: 14px;
  color: #86607a;
`;

// 사용자 프로필 이미지
const UserAvatar = styled.img`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ffffff;
`;

// 로그아웃 버튼
const LogoutButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border: 2px solid #ffffff;
  background: rgba(255, 255, 255, 0.45);
  color: #a1708a;
  border-radius: 999px;
  font-family: 'Jua', sans-serif;
  font-size: 15px;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #ffffff;
    color: #d6457a;
  }
`;

function Header() {
  const location = useLocation();

  // 기존 인증 기능 그대로 사용
  const {
    user,
    isAuthenticated,
    logout,
    loading,
  } = useAuth();

  // 현재 페이지 활성화 표시
  const isActive = (path) => {
    if (location.pathname === path) {
      return 'active';
    }

    return '';
  };

  // 기존 로그아웃 기능 유지
  const handleLogout = async () => {
    await logout();
  };

  return (
    <HeaderContainer>
      <HeaderContent>
        {/* 사이트 제목 */}
        <Title to="/collection">
          <span className="float" aria-hidden="true">🎀</span>{' '}
          Goods COLLECT{' '}
          <span className="float" aria-hidden="true" style={{ animationDelay: '0.6s' }}>🎀</span>
        </Title>
        <Subtitle>좋아하는 굿즈를 차곡차곡 모아요 ♡</Subtitle>

        <NavContainer>
          {/* Goods COLLECT 메뉴 */}
          <Nav>
            {/* 내 컬렉션 */}
            <NavLink
              to="/collection"
              className={isActive('/collection')}
            >
              <FaThLarge />
              내 컬렉션
            </NavLink>

            {/* 굿즈 등록 */}
            {isAuthenticated && (
              <NavLink
                to="/add-goods"
                className={isActive('/add-goods')}
              >
                <FaPlus />
                굿즈 등록
              </NavLink>
            )}

            {/* 컬렉션 통계 */}
            {isAuthenticated && (
              <NavLink
                to="/stats"
                className={isActive('/stats')}
              >
                <FaChartPie />
                컬렉션 통계
              </NavLink>
            )}
            {isAuthenticated && [['wishlist','위시리스트'],['orders','주문 관리'],['budget','가계부'],['sets','수집 목표'],['calendar','캘린더']].map(([path,label]) => <NavLink key={path} to={`/${path}`} className={isActive(`/${path}`)}>{label}</NavLink>)}
          </Nav>

          {/* 로그인 상태 표시 */}
          <UserSection>
            {loading ? (
              <span>로그인 확인 중... 🐰</span>
            ) : isAuthenticated ? (
              <>
                {/* 사용자 이름 */}
                {user && (
                  <UserInfo>
                    {user.avatar && (
                      <UserAvatar
                        src={user.avatar}
                        alt="프로필"
                      />
                    )}

                    <span>
                      {user.name || user.email || '사용자'}님 💕
                    </span>
                  </UserInfo>
                )}

                {/* 로그아웃 */}
                <LogoutButton onClick={handleLogout}>
                  <FaSignOutAlt />
                  로그아웃
                </LogoutButton>
              </>
            ) : (
              <>
                {/* 로그인 */}
                <NavLink
                  to="/login"
                  className={isActive('/login')}
                >
                  <FaSignInAlt />
                  로그인
                </NavLink>

                {/* 회원가입 */}
                <NavLink
                  to="/register"
                  className={isActive('/register')}
                >
                  <FaUserPlus />
                  회원가입
                </NavLink>
              </>
            )}
          </UserSection>
        </NavContainer>
      </HeaderContent>
    </HeaderContainer>
  );
}

export default Header;
