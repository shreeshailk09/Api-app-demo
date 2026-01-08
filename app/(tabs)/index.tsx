import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface Photo {
  id: string;
  author: string;
  download_url: string;
}

export default function HomeScreen() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const fetchPhotos = async () => {
  try {
    if (!refreshing) setLoading(true);
    const response = await fetch('https://picsum.photos/v2/list?page=1&limit=20');
    const data = await response.json();
    setPhotos(data);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};


  useEffect(() => {
    fetchPhotos();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPhotos();
  }, []);

  const renderItem = ({ item }: { item: Photo }) => (
    <TouchableOpacity 
      activeOpacity={0.9} 
      style={styles.card}
      onPress={() => setSelectedPhoto(item)}
    >
      <Image source={{ uri: item.download_url }} style={styles.image} />
      <View style={styles.cardContent}>
        <Text style={styles.authorLabel}>Artist</Text>
        <Text style={styles.title}>{item.author}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gallery</Text>
      </View>

      <FlatList
        data={photos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      <Modal 
        visible={!!selectedPhoto} 
        transparent={true} 
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={() => setSelectedPhoto(null)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {selectedPhoto && (
            <View style={styles.modalContent}>
              <Image 
                source={{ uri: selectedPhoto.download_url }} 
                style={styles.fullImage}
                resizeMode="contain"
              />
              <View style={styles.modalFooter}>
                <Text style={styles.modalAuthor}>{selectedPhoto.author}</Text>
                <Text style={styles.modalId}>Asset ID: {selectedPhoto.id}</Text>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#000',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 240,
  },
  cardContent: {
    padding: 16,
  },
  authorLabel: {
    fontSize: 10,
    color: '#8E8E93',
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 25,
    zIndex: 10,
    padding: 10,
  },
  closeButtonText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '300',
  },
  modalContent: {
    width: width,
    height: height * 0.8,
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  modalFooter: {
    padding: 30,
    alignItems: 'center',
  },
  modalAuthor: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '700',
  },
  modalId: {
    color: '#AAA',
    fontSize: 14,
    marginTop: 8,
  },
});