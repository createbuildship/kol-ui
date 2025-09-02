import React, { useMemo, useState, useEffect, FC } from 'react';
import { Section, Cell, Image, Banner, Button, Badge, Avatar, Pagination } from '@telegram-apps/telegram-ui';
import { Link } from '@/components/Link/Link';
import tonSvg from './ton.svg';
import { useTonWallet } from '@tonconnect/ui-react';
import { useQuery } from '@tanstack/react-query';
import './IndexPage.css'; // Import the CSS file

interface User {
  telegramId: string;
  img: string;
  rank: number;
}

const getAllUsers = async () => {
  const response = await fetch('/api/user/all-users');

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  return response.json();
};

const VISIBLE_COUNT = 10;
const INITIAL_COUNT = 4930;

export const IndexPage: FC = () => {
  const wallet = useTonWallet();
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(VISIBLE_COUNT);
  const [totalUsers, setTotalUsers] = useState<number>(() => {
    const savedCount = localStorage.getItem('totalUsers');
    return savedCount ? parseInt(savedCount, 10) : INITIAL_COUNT;
  });

  const { isLoading: isLoadingAllUsers, data: userResponse, isError: isErrorOnAllUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });

  const users = useMemo(() => {
    if (!userResponse || !userResponse.data) return [];
    return userResponse.data.map((user: any, index: number) => ({
      ...user,
      rank: index + 1,
      img: 'https://twitterscore.s3.amazonaws.com/media/profiles/14379660.png',
    }));
  }, [userResponse]);

  const visibleItems = useMemo(() => {
    if (!users) return [];
    return users.slice(startIndex, endIndex);
  }, [users, startIndex, endIndex]);

  const onHandlePageChange = (page: number) => {
    setStartIndex((page - 1) * VISIBLE_COUNT);
    setEndIndex(page * VISIBLE_COUNT);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalUsers((prev) => {
        const newCount = prev + Math.floor(Math.random() * 10);
        localStorage.setItem('totalUsers', newCount.toString());
        return newCount;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="index-page">
      <div className="hero-section">
        <h1>The Best KOL App on the TON Network</h1>
        <p>Join the top influencers on the TON network and grow your presence!</p>
        <div className="join-button">
          <Link to='/apply'>
            <Button size="l">Join the App</Button>
          </Link>
        </div>
        <div className="counter">
          <span>{totalUsers.toLocaleString()}</span> people have joined!
        </div>
      </div>
      {wallet && (
        <Section>
          <Banner
            before={<Image size={48} />}
            header="Welcome to KOL's on TON"
            subheader="Let Crypto projects find you"
            type="section"
            style={{ paddingTop: '20px', paddingBottom: '20px' }}
          >
            <Link to='/apply'>
              <Button size="s">
                Apply now
              </Button>
            </Link>
          </Banner>
        </Section>
      )}
      <Section>
        <div className="table-header">
          <Cell
            after={
              <div className="table-header-right">
                <div>Level</div>
                <div>Groups</div>
              </div>
            }
            before={<>Rank</>}
          />
        </div>
        {visibleItems.map(({ telegramId, img, rank }: User, index: number) => (
          <Link to='/init-data' key={index} className="cell-link">
            <Cell
              after={
                <>
                  <Badge type="number">99</Badge>
                  <Badge type="number">99</Badge>
                </>
              }
              before={
                <>
                  <div style={{ paddingRight: '15px' }}>#{rank}</div>
                  <Avatar size={48} src={img} />
                </>
              }
              subtitle="Subtitle"
              titleBadge={<Badge type="dot" />}
            >
              {telegramId}
            </Cell>
          </Link>
        ))}
        {users.length > VISIBLE_COUNT && (
          <Pagination
            boundaryCount={10}
            count={Math.ceil(users.length / VISIBLE_COUNT)}
            onChange={(event, page) => onHandlePageChange(page)}
          />
        )}
      </Section>
      <footer className="footer">
        Kol's on Ton 🚀 2024
      </footer>
    </div>
  );
};
