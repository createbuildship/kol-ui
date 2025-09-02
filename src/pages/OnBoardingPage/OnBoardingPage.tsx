import { Section, Cell, Image, List, Banner, Button, Badge, Avatar, Pagination, Modal, Placeholder } from '@telegram-apps/telegram-ui';
import type { ChangeEvent, FC } from 'react';
import { Link } from '@/components/Link/Link.tsx';
import tonSvg from './ton.svg';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TonConnectButton, useTonWallet } from '@tonconnect/ui-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { SafelyRenderChildren } from '@/components/SafelyRenderChildren/SafelyRenderChildren';
import './OnBoardingPage.css';
const getAllUsers = async () => {
  const response = await fetch('/api//user/all-users');
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

type User = {
  id: string;
  telegramId: string;
  rank: number;
  img: string;
  timestamp: Date;
};

const VISIBLE_COUNT = 10;
const INITIAL_COUNT = 4930;

const useRandomInterval = (callback: () => void, minDelay: number, maxDelay: number) => {
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const handle = () => {
      callback();
      timeoutId = setTimeout(handle, Math.random() * (maxDelay - minDelay) + minDelay);
    };

    handle();

    return () => clearTimeout(timeoutId);
  }, [callback, minDelay, maxDelay]);
};

export const OnBoardingPage: FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const wallet = useTonWallet();
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(startIndex + VISIBLE_COUNT);
  const startDate = new Date('2024-07-28');
  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState<number>(() => {
    const savedCount = localStorage.getItem('totalUsers');
    return savedCount ? parseInt(savedCount, 10) : INITIAL_COUNT;
  });

  useEffect(() => {
    const calculateInitialUsers = () => {
      const now = new Date();
      const start = new Date(startDate);
      const daysSinceStart = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const initialUsersCount = daysSinceStart * 5;

      const initialUsers: User[] = Array.from({ length: initialUsersCount }, (_, index) => {
        const userTimestamp = new Date(start.getTime() + (index * (1000 * 60 * 60 * 24 / 5))); // Spaced within the day
        return {
          id: index.toString(),
          telegramId: `User ${index + 1}`,
          rank: index,
          img: 'https://avatars.githubusercontent.com/u/84640980?v=4',
          timestamp: userTimestamp,
        };
      });
      setUsers(initialUsers);
    };

    calculateInitialUsers();
  }, [startDate]);

  const addUser = () => {
    const newUser: User = {
      id: Math.random().toString(36).substring(2),
      telegramId: `New User ${users.length}`,
      rank: users.length,
      img: 'https://avatars.githubusercontent.com/u/84640980?v=4',
      timestamp: new Date(), // Current timestamp
    };
    setUsers((prevUsers) => [...prevUsers, newUser]);
  };

  useRandomInterval(addUser, 100, 300);

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalUsers((prev) => {
        const newCount = prev + Math.floor(Math.random() * 10);
        localStorage.setItem('totalUsers', newCount.toString());
        return newCount;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <List>
      {users &&
        users
          .reverse()
          .map(({ telegramId, img, rank, timestamp }, index) => {
            const now = new Date();
            const isNew = (now.getTime() - new Date(timestamp).getTime()) <= (1000 * 60 * 60); // Check if the user was added within the last 1 hour
            return (
              <Cell
                key={telegramId}
                after={isNew && <Badge type="number">New</Badge>}
                before={
                  <>
                    <div style={{ paddingRight: '15px' }}>#{users.length - index}</div>
                    <Avatar size={48} src={img} />
                  </>
                }
                titleBadge={<Badge type="dot" />}
              >
                {telegramId}
              </Cell>
            );
          })}

      <Modal
        trigger={undefined}
        open={isOpen}
        onOpenChange={setIsOpen}
      >
        <div className="counter">
                <span>{totalUsers.toLocaleString()}</span> people have joined!
        </div>
        <Placeholder
          description="What are you waiting for?"
          header="Kol's on Ton"
        >
          <img
            alt="Telegram sticker"
            src="https://xelene.me/telegram.gif"
            style={{
              display: 'block',
              height: '144px',
              width: '144px',
            }}
          />
          {!wallet && (
            <TonConnectButton className="ton-connect-page__button" />
          )}
          {wallet && (
            <div>
              <Link to="/apply">
                <Button style={{margin:'10px 20px' }} size="l">Apply now</Button>
              </Link>
            </div>
          )}
        </Placeholder>
      </Modal>
    </List>
  );
};
