import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Icon from '@react-native-vector-icons/ionicons';
import socket from "../socket/socket";
import { ThemeContext } from "../Theme/ThemeContext";
import { getMessages } from "../api/chatApi";
import Sound from "react-native-sound";
const ChatScreen = ({ route , navigation }) => {

 const { roomId, ride, driverId } = route.params;

  const { theme } = useContext(ThemeContext);

  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");

  const flatListRef = useRef(null);

  // Join Room
  useEffect(() => {
  console.log("Joining room:", roomId);

  socket.emit("joinRoom", { roomId });
}, [roomId]);

  // Load old messages
  useEffect(() => {
  console.log("Calling loadMessages()");
  loadMessages();
}, [roomId]);

  const loadMessages = async () => {

    try {

      const res = await getMessages(roomId);

     console.log("MESSAGES API =", res.data);

setMessages(res.data.data);

    } catch (err) {

      console.log(err);

    }

  };
//sound 
const messageSound = useRef(null);
useEffect(() =>{
  messageSound.current = new Sound(
   'message.mp3',
   Sound.MAIN_BUNDLE, 
   error => {
    if(error){
      console.log('Failed to load Sound' , error);
      return;
    }

    console.log('message sound loaded');
   }
  );
  return () =>{
    messageSound.current?.release();
  }
} , []);
  // Receive messages
 useEffect(() => {
  console.log("Registering newMessage listener");

  const handler = (message) => {
    console.log("Received message:", message);
    setMessages(prev => [...prev, message]);


    //play sound
    messageSound.current?.play(success =>{
      if(!success){
        console.log('sound failed');
      }
    });
  };

  socket.on("newMessage", handler);

  return () => {
    console.log("Removing newMessage listener");
    socket.off("newMessage", handler);
  };
}, []);

  // Send
  const send = () => {
  if (!text.trim()) return;

  console.log("Sending message...");
  console.log({
    roomId,
    senderRole: "DRIVER",
    senderId: driverId,
    text,
  });

  socket.emit("sendMessage", {
    roomId,
    senderRole: "DRIVER",
    senderId: driverId,
    text,
  });

  setText("");
};

  const renderItem = ({ item }) => {

    const mine = item.senderRole === "DRIVER";

    return (

      <View
        style={[
          styles.message,
          {
            alignSelf: mine ? "flex-end" : "flex-start",
            backgroundColor: mine ? "#2196F3" : "#ddd",
          },
        ]}
      >
        <Text
          style={{
            color: mine ? "#fff" : "#000",
          }}
        >
          {item.text}
        </Text>
      </View>

    );

  };

  return (

    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    ><View style={styles.header}>
    <TouchableOpacity
      onPress={() =>
        navigation.replace("RideScreen", {
          ride,
          driverId,
        })
      }
    >
      <Icon name="close" size={28} color="#000" />
    </TouchableOpacity>
  
    <Text style={styles.headerTitle}>Chat</Text>
  
    <View style={{ width: 28 }} />
  </View>


      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({
            animated: true,
          })
        }
      />

      <View style={styles.bottom}>

        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Type message..."
          style={styles.input}
        />

        <TouchableOpacity
          onPress={send}
          style={styles.send}
        >

          <Icon
            name="send"
            color="#fff"
            size={22}
          />

        </TouchableOpacity>

      </View>

    </KeyboardAvoidingView>

  );

};

export default ChatScreen;

const styles = StyleSheet.create({

  message: {

    padding: 12,

    margin: 8,

    borderRadius: 10,

    maxWidth: "75%",

  },

  bottom: {

    flexDirection: "row",

    padding: 10,

  },

  input: {

    flex: 1,

    borderWidth: 1,

    borderColor: "#ccc",

    borderRadius: 30,

    paddingHorizontal: 15,

  },

  send: {

    marginLeft: 10,

    backgroundColor: "#2196F3",

    justifyContent: "center",

    alignItems: "center",

    width: 50,

    borderRadius: 25,

  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#fff",
  },
  
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

});