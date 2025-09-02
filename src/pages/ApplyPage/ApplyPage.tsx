import { type FC, useMemo, useState } from 'react';
import { useInitData, useLaunchParams, useUtils, type User } from '@telegram-apps/sdk-react';
import { Button, Cell, List, Modal, Placeholder, Section } from '@telegram-apps/telegram-ui';
import {
  useMutation, useQuery,
} from '@tanstack/react-query'
import request  from '../../request';
import { DisplayData, type DisplayDataRow } from '@/components/DisplayData/DisplayData.tsx';
import axios from 'axios';
import { useNavigate } from "react-router-dom";

function getUserRows(user: User): DisplayDataRow[] {
  return [
    { title: 'id', value: user.id.toString() },
    { title: 'username', value: user.username },
    { title: 'photo_url', value: user.photoUrl },
    { title: 'last_name', value: user.lastName },
    { title: 'first_name', value: user.firstName },
    { title: 'is_bot', value: user.isBot },
    { title: 'is_premium', value: user.isPremium },
    { title: 'language_code', value: user.languageCode },
    { title: 'allows_to_write_to_pm', value: user.allowsWriteToPm },
    { title: 'added_to_attachment_menu', value: user.addedToAttachmentMenu },
  ];
}

export const ApplyPage: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const utils = useUtils();
  const initDataRaw = useLaunchParams().initDataRaw;
  const initData = useInitData();

  const navigate = useNavigate();



  // Mutations
  const { mutate, failureReason, isPending, isError, isSuccess } = useMutation({
    mutationFn: addTelegramId,
    onSuccess: (resp) => {
      // Invalidate and refetch
      setTimeout(() => {
        setIsOpen(false);
        navigate("/");
      }, 3000);
    },
    onError: (error) => {
      setIsOpen(false);
      alert(JSON.stringify(error))
    }
  });
  

    
  const initDataRows = useMemo<DisplayDataRow[] | undefined>(() => {
    if (!initData || !initDataRaw) {
      return;
    }
    const {
      hash,
      queryId,
      chatType,
      chatInstance,
      authDate,
      startParam,
      canSendAfter,
      canSendAfterDate,
    } = initData;
    return [
      { title: 'raw', value: initDataRaw },
      { title: 'auth_date', value: authDate.toLocaleString() },
      { title: 'auth_date (raw)', value: authDate.getTime() / 1000 },
      { title: 'hash', value: hash },
      { title: 'can_send_after', value: canSendAfterDate?.toISOString() },
      { title: 'can_send_after (raw)', value: canSendAfter },
      { title: 'query_id', value: queryId },
      { title: 'start_param', value: startParam },
      { title: 'chat_type', value: chatType },
      { title: 'chat_instance', value: chatInstance },
    ];
  }, [initData, initDataRaw]);

  const userRows = useMemo<DisplayDataRow[] | undefined>(() => {
    return initData && initData.user ? getUserRows(initData.user) : undefined;
  }, [initData]);

  const thingToExclude = ['is_premium', 'language_code', 'allows_to_write_to_pm', 'added_to_attachment_menu', 'id', 'is_bot'];
  const filterUserData = userRows ?  userRows.filter((row) => !thingToExclude.includes(row.title) ): undefined;

  const receiverRows = useMemo<DisplayDataRow[] | undefined>(() => {
    return initData && initData.receiver ? getUserRows(initData.receiver) : undefined;
  }, [initData]);

  const chatRows = useMemo<DisplayDataRow[] | undefined>(() => {
    if (!initData?.chat) {
      return;
    }
    const { id, title, type, username, photoUrl } = initData.chat;

    return [
      { title: 'id', value: id.toString() },
      { title: 'title', value: title },
      { title: 'type', value: type },
      { title: 'username', value: username },
      { title: 'photo_url', value: photoUrl },
    ];
  }, [initData]);

  if (!initDataRows) {
    return (
      <Placeholder
        header="Oops"
        description="Application was launched with missing init data"
      >
        <img
          alt="Telegram sticker"
          src="https://xelene.me/telegram.gif"
          style={{ display: 'block', width: '144px', height: '144px' }}
        />
      </Placeholder>
    );
  }

  const keyMapping: { [key: string]: string } = {
    "id": "telegramId",
    "username": "username",
    "photo_url": "photoUrl",
    "last_name": "lastName",
    "first_name": "firstName",
    "is_bot": "isBot",
    "is_premium": "isPremium",
    "language_code": "languageCode",
    "allows_to_write_to_pm": "allowsWriteToPm",
    "added_to_attachment_menu": "addedToAttachmentMenu"
  };
  
 const onHandleSubmition = ( userRows: DisplayDataRow[]) => { 
 
 const remapArrayToObject = (userRows: DisplayDataRow[]) => {
    return userRows.reduce((acc: User | any, item: DisplayDataRow) => {
      const formattedKey = keyMapping[item.title];
      
      let value;
      if (typeof item.value === 'string') {
        value = item.value;
      } else if (typeof item.value === 'boolean') {
        value = item.value;
      } else {
        value = false;
      }
  
      acc[formattedKey] = value;
      return acc;
    }, {});
  };

  setIsOpen(true);
  const map =  remapArrayToObject(userRows);
  const fixMissingFields = {
    ...map,
    telegramId: map.username
  }
  alert(JSON.stringify(fixMissingFields))
  mutate(fixMissingFields as user)
 }

  return (
    <>
      <List>
        {userRows && <DisplayData header={'User'} rows={filterUserData as DisplayDataRow[]}/>}
        <Button size="s" onClick={() => onHandleSubmition(userRows as DisplayDataRow[])} >
          Confirm and Apply
        </Button>
      </List>
      <Modal
        trigger={undefined}
        open={isOpen}
        onOpenChange={setIsOpen}
      >
       <Placeholder
          description="Confirming your application"
          header="Applying"
        >
          <img
            alt="Telegram sticker"
            src="https://xelene.me/telegram.gif"
            style={{
              display: 'block',
              height: '144px',
              width: '144px'
            }}
          />
        </Placeholder>
      </Modal>
      </>
  );
};

type user = {
  "telegramId": string;
  "username":  string;
  "photoUrl":  string;
  "lastName":  string;
  "firstName":  string;
  "isBot": boolean;
  "isPremium": boolean;
  "languageCode":  string;
  "allowsWriteToPm":boolean;
  "addedToAttachmentMenu": boolean;
}

const addTelegramId = async (user: user) => {
  alert(JSON.stringify(user))
  const response = await fetch(`/user/create-user`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(user),
  });
  
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
  
    return response.json();
};

