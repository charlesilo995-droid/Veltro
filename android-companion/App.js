import React, { useState } from 'react';
import { Alert, Linking, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Calendar from 'expo-calendar';
import * as Notifications from 'expo-notifications';
import * as IntentLauncher from 'expo-intent-launcher';

const API = 'https://veltro-5be.pages.dev';
const purple = '#9B7BFF';

function Action({ title, detail, onPress }) {
  return <TouchableOpacity accessibilityRole="button" style={s.action} onPress={onPress}>
    <View style={{flex:1}}><Text style={s.actionTitle}>{title}</Text><Text style={s.detail}>{detail}</Text></View>
    <Text style={s.arrow}>›</Text>
  </TouchableOpacity>;
}

export default function App() {
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState('Your Android companion is ready. Choose a phone action below.');
  const [busy, setBusy] = useState(false);

  async function askAI() {
    if (!message.trim() || busy) return;
    setBusy(true);
    try {
      const response = await fetch(API + '/api/assistant', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ message: message.trim(), history: [] })
      });
      const data = await response.json();
      setAnswer(data.reply || data.error || 'The assistant did not return a response.');
    } catch {
      setAnswer('Could not reach Veltro. Check your internet connection and try again.');
    } finally { setBusy(false); }
  }

  async function openAndroidSettings() {
    if (Platform.OS !== 'android') return;
    try { await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.SETTINGS); }
    catch { Alert.alert('Settings unavailable', 'Open Android Settings from your phone.'); }
  }

  async function createCalendarEvent() {
    const { status } = await Calendar.requestCalendarPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permission needed', 'Allow calendar access when Android asks, then try again.');
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const calendar = calendars.find(c => c.allowsModifications && c.isPrimary) || calendars.find(c => c.allowsModifications);
    if (!calendar) return Alert.alert('No editable calendar', 'Add a calendar to your phone, then try again.');
    const startDate = new Date(Date.now() + 60 * 60 * 1000);
    const id = await Calendar.createEventAsync(calendar.id, {
      title: 'Veltro test reminder',
      startDate,
      endDate: new Date(startDate.getTime() + 30 * 60 * 1000),
      notes: 'Created by Veltro after your request.'
    });
    Alert.alert('Added to calendar', 'A test event was added for one hour from now.');
  }

  async function scheduleNotification() {
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission needed', 'Allow notifications in Android when prompted.');
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Veltro reminder', body: 'This is your test reminder.' },
      trigger: { seconds: 10 }
    });
    Alert.alert('Reminder scheduled', 'A test notification will appear in about 10 seconds.');
  }

  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor="#09090F" />
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.eyebrow}>DEVWIZ TECHNOLOGIES</Text>
      <Text style={s.brand}>Veltro<Text style={{color:purple}}>.</Text></Text>
      <Text style={s.sub}>Your AI phone brain</Text>
      <View style={s.panel}>
        <Text style={s.panelLabel}>ASK VELTRO</Text>
        <Text style={s.answer}>{answer}</Text>
        <TextInput value={message} onChangeText={setMessage} placeholder="Ask me something..." placeholderTextColor="#777487" style={s.input} multiline />
        <TouchableOpacity style={s.primary} onPress={askAI} disabled={busy}><Text style={s.primaryText}>{busy ? 'Thinking…' : 'Ask assistant'}</Text></TouchableOpacity>
      </View>
      <Text style={s.section}>PHONE ACTIONS</Text>
      <Action title="Open phone settings" detail="Jump to Android system settings" onPress={openAndroidSettings} />
      <Action title="Call a number" detail="Opens the dialer; you confirm the call" onPress={() => Linking.openURL('tel:')} />
      <Action title="Write an SMS" detail="Opens your messaging app; you review and send" onPress={() => Linking.openURL('sms:')} />
      <Action title="Open maps" detail="Launches your default maps app" onPress={() => Linking.openURL('https://www.google.com/maps')} />
      <Text style={s.section}>ORGANIZE</Text>
      <Action title="Create calendar event" detail="Asks for calendar permission first" onPress={createCalendarEvent} />
      <Action title="Test a reminder" detail="Requests notification permission, then schedules a test" onPress={scheduleNotification} />
      <View style={s.notice}><Text style={s.noticeTitle}>Your privacy stays in your hands</Text><Text style={s.detail}>Veltro only requests access when you use a feature. Calls and texts open your phone apps for your confirmation. It does not silently read messages, notifications or control other apps.</Text></View>
      <Text style={s.footer}>VELTRO ANDROID COMPANION · EARLY BUILD</Text>
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#09090F'}, container:{padding:22,paddingBottom:48},
  eyebrow:{color:purple,fontSize:10,fontWeight:'800',letterSpacing:2,marginTop:14},
  brand:{color:'#F7F5FF',fontSize:42,fontWeight:'900',marginTop:8,letterSpacing:-1.5},
  sub:{color:'#A7A3B8',fontSize:14,marginBottom:24},
  panel:{backgroundColor:'#171622',borderColor:'#302A45',borderWidth:1,borderRadius:22,padding:18,marginBottom:26},
  panelLabel:{color:purple,fontSize:10,fontWeight:'800',letterSpacing:1.8,marginBottom:10},
  answer:{color:'#F4F1FF',fontSize:15,lineHeight:23,marginBottom:14},
  input:{minHeight:48,maxHeight:110,backgroundColor:'#0D0C14',borderRadius:13,padding:13,color:'#fff',borderWidth:1,borderColor:'#39334D'},
  primary:{backgroundColor:purple,borderRadius:13,padding:14,alignItems:'center',marginTop:10},
  primaryText:{color:'#100C1B',fontWeight:'900'},
  section:{color:'#9B95AD',fontSize:11,fontWeight:'800',letterSpacing:1.6,marginBottom:10,marginTop:4},
  action:{flexDirection:'row',alignItems:'center',backgroundColor:'#15141E',borderColor:'#292637',borderWidth:1,borderRadius:16,padding:16,marginBottom:9,minHeight:72},
  actionTitle:{color:'#F6F3FF',fontSize:15,fontWeight:'700'},detail:{color:'#9B97A9',fontSize:12,lineHeight:18,marginTop:4},
  arrow:{color:purple,fontSize:28,paddingLeft:12},
  notice:{backgroundColor:'#171622',borderRadius:16,padding:16,marginTop:18,borderWidth:1,borderColor:'#302A45'},
  noticeTitle:{color:'#F5F1FF',fontWeight:'800',marginBottom:6},
  footer:{color:'#686477',fontSize:9,letterSpacing:1.2,textAlign:'center',marginTop:28}
});