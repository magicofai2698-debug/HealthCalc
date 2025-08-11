import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Voice from '@react-native-community/voice';
import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase({ name: 'foods.sqlite', createFromLocation: 1 });

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState('en'); // 'en' or 'hi'

  useEffect(() => {
    Voice.onSpeechResults = (event) => {
      if (event.value && event.value.length > 0) {
        setQuery(event.value[0]);
        searchFood(event.value[0]);
      }
      setListening(false);
    };
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const searchFood = (text) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM foods WHERE name_en LIKE ? OR name_hi LIKE ?",
        [`%${text}%`, `%${text}%`],
        (tx, results) => {
          let rows = [];
          for (let i = 0; i < results.rows.length; i++) {
            rows.push(results.rows.item(i));
          }
          setResults(rows);
        }
      );
    });
  };

  const startListening = async () => {
    setListening(true);
    try {
      await Voice.start(lang === 'en' ? 'en-US' : 'hi-IN');
    } catch (e) {
      console.error(e);
      setListening(false);
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={toggleLang} style={styles.langButton}>
        <Text style={styles.langButtonText}>
          {lang === 'en' ? 'Switch to Hindi' : 'अंग्रेज़ी पर जाएं'}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          searchFood(t);
        }}
        placeholder={lang === 'en' ? 'Search food...' : 'खाद्य खोजें...'}
      />

      <TouchableOpacity onPress={startListening} style={styles.micButton}>
        <Text style={styles.micText}>
          {listening ? (lang === 'en' ? 'Listening...' : 'सुन रहा है...') : (lang === 'en' ? '🎤 Speak' : '🎤 बोलें')}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemTitle}>
              {lang === 'en' ? item.name_en : item.name_hi}
            </Text>
            <Text>Calories: {item.calories}</Text>
            <Text>Protein: {item.protein} g</Text>
            <Text>Carbs: {item.carbs} g</Text>
            <Text>Fats: {item.fats} g</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 8 },
  micButton: { backgroundColor: '#4CAF50', padding: 10, borderRadius: 8, marginBottom: 10, alignItems: 'center' },
  micText: { color: '#fff', fontSize: 16 },
  langButton: { backgroundColor: '#2196F3', padding: 8, borderRadius: 8, marginBottom: 10 },
  langButtonText: { color: '#fff', textAlign: 'center' },
  item: { backgroundColor: '#f9f9f9', padding: 10, marginVertical: 5, borderRadius: 8 },
  itemTitle: { fontWeight: 'bold', fontSize: 16 },
});
