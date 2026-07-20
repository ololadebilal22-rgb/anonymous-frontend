import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, Button, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import io from 'socket.io-client';

const socket = io("https://anonymous-chat-server-2lug.onrender.com");

export default function App() {
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [username, setUsername] = useState('Anonymous'); // New state for nickname
  const [isConnected, setIsConnected] = useState(false);
  const flatListRef = useRef();

 useEffect(() => {
    socket.on('connect', () => setIsConnected(true));
    
    // Load history when app starts
    socket.on('chat history', (history) => {
      setMessages(history);
    });

    socket.on('chat message', (data) => {
      setMessages((prev) => [...prev, { id: Date.now().toString(), ...data }]);
    });
  }, []);

  const sendMessage = () => {
    if (messageText.trim()) {
      // Send both text and current username
      socket.emit('chat message', { text: messageText, user: username });
      setMessageText('');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Text style={styles.title}>Anonymous Chat</Text>
      
      {/* Nickname Input */}
      <TextInput 
        style={styles.nameInput}
        placeholder="Enter your nickname..."
        value={username}
        onChangeText={setUsername}
      />

      <FlatList 
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        onContentSizeChange={() => flatListRef.current.scrollToEnd()}
        renderItem={({ item }) => (
          <View style={styles.bubble}>
            <Text style={styles.userText}>{item.user}</Text>
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
        style={styles.list}
      />

      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input}
          placeholder="Type a message..."
          value={messageText}
          onChangeText={setMessageText}
        />
        <Button title="Send" onPress={sendMessage} />
      </View>
    </KeyboardAvoidingView>
  );
}



const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 20 },
  nameInput: { padding: 8, borderWidth: 1, borderColor: '#ccc', borderRadius: 10, marginVertical: 10, backgroundColor: '#fff' },
  list: { flex: 1, width: '100%' },
  bubble: { backgroundColor: '#007AFF', padding: 12, borderRadius: 15, marginVertical: 5, alignSelf: 'flex-start', maxWidth: '80%' },
  userText: { fontSize: 12, color: '#e0e0e0', marginBottom: 2 },
  messageText: { color: 'white', fontSize: 16 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', paddingBottom: 20 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 20, marginRight: 10, backgroundColor: 'white' }
});