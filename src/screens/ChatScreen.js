import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';

import Icon from '@react-native-vector-icons/ionicons';
import socket from '../socket/socket';
import { ThemeContext } from '../Theme/ThemeContext';
import { getMessages } from '../api/chatApi';
import Sound from 'react-native-sound';

const ChatScreen = ({ route, navigation }) => {
  const { roomId, ride, driverId } = route.params;

  const { theme } = useContext(ThemeContext);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  const flatListRef = useRef(null);

  // =========================
  // JOIN ROOM
  // =========================
  useEffect(() => {
    console.log('Joining room:', roomId);

    socket.emit('joinRoom', { roomId });
  }, [roomId]);

  // =========================
// LOAD OLD MESSAGES
// =========================
const loadMessages = useCallback(async () => {
  try {
    console.log('Calling loadMessages()');

    const res = await getMessages(roomId);

    console.log('MESSAGES API =', res.data);

    setMessages(res.data.data);
  } catch (err) {
    console.log(err);
  }
}, [roomId]);

useEffect(() => {
  loadMessages();
}, [loadMessages]);

  // =========================
  // MESSAGE SOUND
  // =========================
  const messageSound = useRef(null);

  useEffect(() => {
    messageSound.current = new Sound(
      'message.mp3',
      Sound.MAIN_BUNDLE,
      error => {
        if (error) {
          console.log('Failed to load Sound', error);
          return;
        }

        console.log('message sound loaded');
      },
    );

    return () => {
      messageSound.current?.release();
    };
  }, []);

  // =========================
  // RECEIVE MESSAGES
  // =========================
  useEffect(() => {
    console.log('Registering newMessage listener');

    const handler = message => {
      console.log('Received message:', message);

      setMessages(prev => [...prev, message]);

      messageSound.current?.play(success => {
        if (!success) {
          console.log('sound failed');
        }
      });
    };

    socket.on('newMessage', handler);

    return () => {
      console.log('Removing newMessage listener');

      socket.off('newMessage', handler);
    };
  }, []);

  // =========================
  // SEND MESSAGE
  // =========================
  const send = () => {
    if (!text.trim()) return;

    console.log('Sending message...');

    console.log({
      roomId,
      senderRole: 'DRIVER',
      senderId: driverId,
      text,
    });

    socket.emit('sendMessage', {
      roomId,
      senderRole: 'DRIVER',
      senderId: driverId,
      text,
    });

    setText('');
  };

  // =========================
  // MESSAGE ITEM
  // =========================
  const renderItem = ({ item }) => {
    const mine = item.senderRole === 'DRIVER';

    return (
      <View
        style={[
          styles.messageRow,
          {
            justifyContent: mine ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        {!mine && (
          <View
            style={[
              styles.smallAvatar,
              {
                backgroundColor: theme.primary,
              },
            ]}
          >
            <Icon name="person" size={16} color="#fff" />
          </View>
        )}

        <View
          style={[
            styles.message,
            {
              backgroundColor: mine
                ? theme.primary
                : theme.card,
              borderBottomRightRadius: mine ? 5 : 18,
              borderBottomLeftRadius: mine ? 18 : 5,
              borderColor: theme.border || '#e5e7eb',
            },
          ]}
        >
          <Text
            style={[
              styles.messageText,
              {
                color: mine
                  ? '#fff'
                  : theme.text,
              },
            ]}
          >
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.primary}
      />

      {/* ================= HEADER ================= */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.primary,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            console.log('CROSS CLICKED');
            navigation.goBack();
          }}
        >
          <Icon
            name="close"
            size={25}
            color="#fff"
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar}>
            <Icon
              name="person"
              size={21}
              color={theme.primary}
            />
          </View>

          <View>
            <Text style={styles.headerTitle}>
              Passenger
            </Text>

            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />

              <Text style={styles.onlineText}>
                Active chat
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Icon
            name="chatbubble-ellipses-outline"
            size={23}
            color="#fff"
          />
        </View>
      </View>

      {/* ================= CHAT AREA ================= */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item, index) =>
          item._id || index.toString()
        }
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({
            animated: true,
          })
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIcon,
                {
                  backgroundColor:
                    theme.primary + '18',
                },
              ]}
            >
              <Icon
                name="chatbubbles-outline"
                size={38}
                color={theme.primary}
              />
            </View>

            <Text
              style={[
                styles.emptyTitle,
                {
                  color: theme.text,
                },
              ]}
            >
              Start a conversation
            </Text>

            <Text
              style={[
                styles.emptyText,
                {
                  color: theme.text + '80',
                },
              ]}
            >
              Send a message to communicate with the
              passenger.
            </Text>
          </View>
        }
      />

      {/* ================= INPUT AREA ================= */}
      <View
        style={[
          styles.inputArea,
          {
            backgroundColor: theme.card,
            borderTopColor:
              theme.border || '#e5e7eb',
          },
        ]}
      >
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: theme.background,
              borderColor:
                theme.border || '#e5e7eb',
            },
          ]}
        >
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={
              theme.text + '70'
            }
            style={[
              styles.input,
              {
                color: theme.text,
              },
            ]}
            multiline
            maxLength={500}
          />

          {text.length > 0 && (
            <TouchableOpacity
              onPress={() => setText('')}
              style={styles.clearButton}
            >
              <Icon
                name="close-circle"
                size={19}
                color={theme.text + '60'}
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={send}
          activeOpacity={0.8}
          style={[
            styles.send,
            {
              backgroundColor: text.trim()
                ? theme.primary
                : theme.primary + '70',
            },
          ]}
        >
          <Icon
            name="send"
            color="#fff"
            size={20}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ================= HEADER =================

  header: {
    height: 75,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },

  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },

  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },

  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#b7ffcf',
    marginRight: 5,
  },

  onlineText: {
    color: '#eafff2',
    fontSize: 11,
  },

  headerRight: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ================= CHAT =================

  chatContent: {
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 15,
    flexGrow: 1,
  },

  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 10,
  },

  smallAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
  },

  message: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 18,
    maxWidth: '76%',
    borderWidth: 1,
  },

  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },

  // ================= EMPTY =================

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },

  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 7,
  },

  emptyText: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },

  // ================= INPUT =================

  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 15 : 10,
    borderTopWidth: 1,
  },

  inputWrapper: {
    flex: 1,
    minHeight: 48,
    maxHeight: 110,
    borderRadius: 25,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 17,
    paddingRight: 8,
  },

  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 90,
    paddingVertical: 10,
  },

  clearButton: {
    padding: 5,
  },

  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginLeft: 9,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },
});