import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    LayoutAnimation,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FAB from '../../components/FAB';
import COLORS from '../../constants/colors';

const NoteScreen = () => {
  const [notes, setNotes] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  
  // State Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState('#252525'); // Default Dark
  const [editingId, setEditingId] = useState(null);

  // Pilihan Warna Note
  const NOTE_COLORS = [
    '#252525', // Dark (Default)
    '#388E3C', // Green (Idea)
    '#1976D2', // Blue (Plan)
    '#D32F2F', // Red (Important)
    '#FBC02D', // Yellow (Shopping)
    '#7B1FA2', // Purple (Dream)
  ];

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const stored = await AsyncStorage.getItem('financial_notes');
      if (stored) setNotes(JSON.parse(stored));
    } catch (e) { console.error(e); }
  };

  const saveNotesToStorage = async (newNotes) => {
    try {
      await AsyncStorage.setItem('financial_notes', JSON.stringify(newNotes));
    } catch (e) { console.error(e); }
  };

  const handleSave = () => {
    if (!title && !content) return;

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    let newNotes = [...notes];
    
    if (editingId) {
      // Edit Mode
      newNotes = newNotes.map(n => n.id === editingId ? { 
        ...n, title, content, color: selectedColor, date: new Date().toISOString() 
      } : n);
    } else {
      // Add Mode
      const newNote = {
        id: Date.now().toString(),
        title,
        content,
        color: selectedColor,
        date: new Date().toISOString()
      };
      newNotes = [newNote, ...newNotes];
    }

    setNotes(newNotes);
    saveNotesToStorage(newNotes);
    closeModal();
  };

  const handleDelete = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const filtered = notes.filter(n => n.id !== id);
    setNotes(filtered);
    saveNotesToStorage(filtered);
    if (editingId === id) closeModal();
  };

  const openModal = (note = null) => {
    if (note) {
      setEditingId(note.id);
      setTitle(note.title);
      setContent(note.content);
      setSelectedColor(note.color);
    } else {
      setEditingId(null);
      setTitle('');
      setContent('');
      setSelectedColor('#252525');
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingId(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: item.color === '#252525' ? '#1E1E1E' : item.color }]} 
      onPress={() => openModal(item)}
      activeOpacity={0.8}
    >
      {item.title ? <Text style={styles.cardTitle}>{item.title}</Text> : null}
      <Text style={styles.cardContent} numberOfLines={6}>{item.content}</Text>
      <Text style={styles.cardDate}>
        {new Date(item.date).toLocaleDateString('id-ID', {day:'numeric', month:'short'})}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      
      {/* HEADER SIMPLE */}
      <View style={styles.header}>
         <Icon name="sticker-text-outline" size={24} color={COLORS.textSub} style={{marginRight:10}} />
         <Text style={styles.headerTitle}>Financial Memo & Wishlist</Text>
      </View>

      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={2} // Grid 2 Kolom
        columnWrapperStyle={{justifyContent: 'space-between'}}
        contentContainerStyle={{padding: 15, paddingBottom: 100}}
        ListEmptyComponent={
          <View style={{alignItems:'center', marginTop:100, opacity:0.6}}>
             <Icon name="pencil-plus-outline" size={50} color={COLORS.textSub}/>
             <Text style={{color:COLORS.textSub, marginTop:10}}>Tulis rencana trading atau wishlist...</Text>
          </View>
        }
      />

      {/* MODAL INPUT NOTE */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
           <View style={[styles.modalContent, {backgroundColor: selectedColor === '#252525' ? '#1E1E1E' : selectedColor}]}>
              
              {/* Header Modal */}
              <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:15}}>
                 <TouchableOpacity onPress={closeModal}>
                    <Icon name="close" size={24} color="#FFF"/>
                 </TouchableOpacity>
                 
                 {editingId && (
                   <TouchableOpacity onPress={() => handleDelete(editingId)}>
                      <Icon name="trash-can-outline" size={24} color="#FFF"/>
                   </TouchableOpacity>
                 )}
              </View>

              {/* Inputs */}
              <TextInput 
                 style={styles.inputTitle} 
                 placeholder="Judul (Opsional)" 
                 placeholderTextColor="rgba(255,255,255,0.5)"
                 value={title} onChangeText={setTitle}
                 maxLength={40}
              />
              <TextInput 
                 style={styles.inputBody} 
                 placeholder="Tulis catatan..." 
                 placeholderTextColor="rgba(255,255,255,0.5)"
                 multiline
                 value={content} onChangeText={setContent}
              />

              {/* Color Picker */}
              <View style={styles.colorRow}>
                 {NOTE_COLORS.map(color => (
                   <TouchableOpacity 
                      key={color} 
                      style={[styles.colorCircle, {backgroundColor: color}, selectedColor === color && styles.colorSelected]}
                      onPress={() => setSelectedColor(color)}
                   />
                 ))}
              </View>

              {/* Save Button */}
              <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                 <Text style={{fontWeight:'bold', color: '#000'}}>Simpan Catatan</Text>
              </TouchableOpacity>

           </View>
        </KeyboardAvoidingView>
      </Modal>

      <FAB onPress={() => openModal(null)} icon="pencil" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  
  header: { 
    flexDirection:'row', alignItems:'center', justifyContent:'center', 
    padding:15, borderBottomWidth:1, borderBottomColor:'#222' 
  },
  headerTitle: { color: COLORS.textSub, fontWeight:'bold', textTransform:'uppercase', fontSize:12 },

  // Card Style
  card: {
    width: '48%', marginBottom: 15, borderRadius: 12, padding: 15,
    elevation: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
  },
  cardTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  cardContent: { color: 'rgba(255,255,255,0.9)', fontSize: 13, lineHeight: 18 },
  cardDate: { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 10, textAlign:'right' },

  // Modal Style
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
  modalContent: { borderRadius: 20, padding: 20, elevation: 10, maxHeight: '80%' },
  
  inputTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginBottom: 15 },
  inputBody: { fontSize: 16, color: '#FFF', flex: 1, textAlignVertical: 'top', minHeight: 150 },
  
  colorRow: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 20 },
  colorCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: '#FFF' },
  colorSelected: { borderWidth: 3, borderColor: '#FFF', transform: [{scale: 1.2}] },
  
  btnSave: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, alignItems: 'center' }
});

export default NoteScreen;