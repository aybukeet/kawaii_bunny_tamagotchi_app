import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Dimensions, Easing, Alert, Image } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function App() {
  // --- STATE YÖNETİMİ ---
  const [aclik, setAclik] = useState(10); // 10 tam tok
  const [mutluluk, setMutluluk] = useState(10); // 10 tam mutlu
  const [enerji, setEnerji] = useState(10);
  const [para, setPara] = useState(50); // Başlangıç parası
  const [puan, setPuan] = useState(0);
  const [screen, setScreen] = useState('home'); // 'home' | 'feed' | 'game' | 'skyjump' | 'starpopper' | 'sleep'
  
  // Yiyecekler (Fiyatlı)
  const [feedItems, setFeedItems] = useState([
    {name: 'Havuç', icon: '🥕', cost: 10, a: 3, p: 5}, 
    {name: 'Pasta', icon: '🍰', cost: 25, a: 5, m: 2, p: 8}, 
    {name: 'Su', icon: '💧', cost: 5, a: 1, e: 2, p: 3}
  ]);
  const [interactionMessage, setInteractionMessage] = useState('');

  // Level otomatik hesaplama
  const getLevel = () => {
    if (puan < 50) return { levelStr: 'Level 1 ⭐', num: 1 };
    if (puan < 100) return { levelStr: 'Level 2 ⭐⭐', num: 2 };
    return { levelStr: 'Level 3 ⭐⭐⭐', num: 3 };
  };
  const levelData = getLevel();

  // Animasyon
  const sallanmaAnim = useRef(new Animated.Value(0)).current;
  const uykuAnim = useRef(new Animated.Value(1)).current;

  // Tavşan animasyonu loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(sallanmaAnim, { toValue: 1, duration: 800, useNativeDriver: true, easing: Easing.sin }),
        Animated.timing(sallanmaAnim, { toValue: -1, duration: 1600, useNativeDriver: true, easing: Easing.sin }),
        Animated.timing(sallanmaAnim, { toValue: 0, duration: 800, useNativeDriver: true, easing: Easing.sin }),
      ])
    ).start();
  }, [sallanmaAnim]);

  // Uyku animasyonu
  useEffect(() => {
    if (screen === 'sleep') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(uykuAnim, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
          Animated.timing(uykuAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
        ])
      ).start();
    } else {
      uykuAnim.setValue(1);
    }
  }, [screen, uykuAnim]);

  // Periyodik Stat Düşüşü
  useEffect(() => {
    const interval = setInterval(() => {
      setAclik(prev => Math.max(0, prev - 1)); // Açlık düşer (0'a giderse açtır)
      setEnerji(prev => Math.max(0, prev - 1));
      setMutluluk(prev => Math.max(0, prev - 0.5));
    }, 30000); // 30 sn
    return () => clearInterval(interval);
  }, []);

  // Karakter Görseli
  const [bunnyImg, setBunnyImg] = useState(require('./assets/bunny_pixel_alpha.png'));

  const gosterMessage = (msg) => {
    setInteractionMessage(msg);
    setTimeout(() => setInteractionMessage(''), 1500);
  };

  const navItems = ['feed', 'game', 'sleep'];

  // Button handlers
  const onSolButon = () => {
    if (navItems.includes(screen)) {
      const idx = navItems.indexOf(screen);
      setScreen(navItems[(idx - 1 + navItems.length) % navItems.length]);
    } else if (screen === 'home') {
      setScreen('game');
    }
  };
  
  const onOrtaButon = () => {
    if (screen === 'home') setScreen('feed'); // starts menu loop
  };

  const onSagButon = () => {
    if (navItems.includes(screen)) {
      const idx = navItems.indexOf(screen);
      setScreen(navItems[(idx + 1) % navItems.length]);
    } else if (screen !== 'home' && screen !== 'skyjump' && screen !== 'starpopper') {
      setScreen('home'); // Geri dön
    } else if (screen === 'skyjump' || screen === 'starpopper') {
      setScreen('game'); // sub menu geri
    }
  };

  const sevBeni = () => {
    setMutluluk(p => Math.min(10, p + 2));
    setPuan(p => p + 5);
    gosterMessage("💖 Sevgi!");
  };

  // EKRAN: HOME
  const renderHome = () => (
    <View style={styles.screenContent}>
      <Text style={styles.levelText}>{levelData.levelStr}  |  Para: 🪙{para}</Text>
      
      {/* Stat Barları */}
      <View style={styles.statsContainer}>
        <StatBar label="Tokluk" value={aclik} color="#FF6B6B" />
        <StatBar label="Mutluluk" value={Math.round(mutluluk)} color="#4ECDC4" />
        <StatBar label="Enerji" value={enerji} color="#FFE66D" />
      </View>

      <TouchableOpacity onPress={sevBeni} activeOpacity={0.8}>
        <Animated.View style={[{ transform: [{ rotate: sallanmaAnim.interpolate({inputRange: [-1, 1], outputRange: ['-5deg', '5deg']}) }] }] }>
          <Image source={bunnyImg} style={styles.characterImg} resizeMode="contain" />
        </Animated.View>
      </TouchableOpacity>
      {interactionMessage ? <Text style={styles.actionMessageAbsolute}>{interactionMessage}</Text> : null}
      
      {/* Menu ikonları */}
      <View style={styles.menuIcons}>
        <TouchableOpacity onPress={() => setScreen('feed')}><Text style={styles.menuIcon}>🍽️</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => sevBeni()}><Text style={styles.menuIcon}>💖</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setScreen('game')}><Text style={styles.menuIcon}>🎮</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setScreen('sleep')}><Text style={styles.menuIcon}>💤</Text></TouchableOpacity>
      </View>
    </View>
  );

  // EKRAN: FEED
  const renderFeed = () => (
    <View style={styles.screenContent}>
      <Text style={styles.levelText}>Market  |  Para: 🪙{para}</Text>
      <Text style={styles.titleText}>Tavşanını Besle! 🍽️</Text>
      
      <Animated.View style={[{ transform: [{ rotate: sallanmaAnim.interpolate({inputRange: [-1, 1], outputRange: ['-5deg', '5deg']}) }] }] }>
          <Image source={bunnyImg} style={styles.characterImgSmall} resizeMode="contain" />
      </Animated.View>
      
      {interactionMessage ? <Text style={styles.actionMessage}>{interactionMessage}</Text> : null}
      
      <View style={styles.buttonList}>
        {feedItems.map((item, i) => (
          <TouchableOpacity key={i} style={[styles.actionBtn, para < item.cost && styles.actionBtnDisabled]} onPress={() => {
            if (para >= item.cost) {
                setPara(p => p - item.cost);
                setAclik(p => Math.min(10, p + (item.a || 0)));
                if(item.m) setMutluluk(p => Math.min(10, p + item.m));
                if(item.e) setEnerji(p => Math.min(10, p + item.e));
                setPuan(p => p + item.p);
                gosterMessage("nom nom 😋");
            } else {
                gosterMessage("Yetersiz 🪙!");
            }
          }}>
            <Text style={styles.btnText}>{item.icon} {item.name} (-🪙{item.cost})</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.actionBtnBack} onPress={() => setScreen('home')}>
          <Text style={styles.btnText}>↩ Geri</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // EKRAN: SLEEP
  const renderSleep = () => (
    <View style={styles.screenContent}>
      <Text style={styles.titleText}>İyi Geceler 💤</Text>
      <Animated.View style={[{ opacity: uykuAnim }]}>
          <Image source={bunnyImg} style={styles.characterImg} resizeMode="contain" />
      </Animated.View>
      <Animated.Text style={{ opacity: uykuAnim, fontSize: 30, marginTop: 10 }}>z z z...</Animated.Text>

      <View style={[styles.buttonList, { marginTop: 30 }]}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => {
          setEnerji(p => Math.min(10, p + 4)); setPara(p => p + 5); setPuan(p => p + 3);
          gosterMessage("Derin uyku...");
        }}>
          <Text style={styles.btnText}>Uyut (+4⚡, +5🪙)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtnBack} onPress={() => setScreen('home')}>
          <Text style={styles.btnText}>↩ Uyan</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // EKRAN: GAME MENU
  const renderGameMenu = () => (
    <View style={styles.screenContent}>
      <Text style={styles.levelText}>Oyun Odası  |  Para: 🪙{para}</Text>
      <Text style={styles.titleText}>Hangi oyunu oynayalım? 🎮</Text>
      <View style={styles.buttonList}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setScreen('havucyakala')}>
          <Text style={styles.btnText}>🥕 Havuç Yakala</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setScreen('hizlitikla')}>
          <Text style={styles.btnText}>👆 Hızlı Tıkla</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtnBack} onPress={() => setScreen('home')}>
          <Text style={styles.btnText}>↩ Geri</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {/* Dış Çerçeve: Oval Cihaz */}
        <View style={styles.deviceFrame}>
          {/* Üst Kalp */}
          <View style={styles.topHeart}>
            <Text style={{fontSize: 30}}>💜</Text>
          </View>

          {/* İç Ekran */}
          <View style={styles.innerScreenContainer}>
            <View style={styles.innerScreen}>
              {/* Oda Arka Planı */}
              <Image source={require('./assets/room.png')} style={{...StyleSheet.absoluteFillObject, width: '100%', height: '100%'}} resizeMode="cover" />
              <View style={{...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.4)'}} />
              
              <View style={styles.decorativeIconsTop}>
                <Text>🍽️</Text><Text>🎮</Text><Text>🛁</Text><Text>💤</Text><Text>❤️</Text>
              </View>
              
              {/* Ekran İçeriği */}
              <View style={styles.actualContent}>
                {screen === 'home' && renderHome()}
                {screen === 'feed' && renderFeed()}
                {screen === 'sleep' && renderSleep()}
                {screen === 'game' && renderGameMenu()}
                {screen === 'havucyakala' && <HavucYakala bunnyImg={bunnyImg} onSuccess={(p, coin, tok, mut) => { 
                  setPuan(sp => sp + p);
                  setPara(pr => pr + coin);
                  setAclik(a => Math.min(10, a + tok));
                  setMutluluk(m => Math.max(0, m + mut));
                }} onBack={() => setScreen('game')} />}
                {screen === 'hizlitikla' && <HizliTikla bunnyImg={bunnyImg} onSuccess={(p, coin) => { 
                  setPuan(sp => sp + p);
                  setPara(pr => pr + coin);
                }} onBack={() => setScreen('game')} />}
              </View>

              <View style={styles.decorativeIconsBottom}>
                <Text>🎩</Text><Text>🎁</Text><Text>📖</Text><Text>🍀</Text><Text>😊</Text>
              </View>
            </View>
          </View>

          {/* Alt 3 Fiziksel Buton */}
          <View style={styles.physicalButtonsRow}>
            <TouchableOpacity style={styles.hardwareBtn} onPress={onSolButon}><View style={styles.hardwareBtnInner}/></TouchableOpacity>
            <TouchableOpacity style={styles.hardwareBtn} onPress={onOrtaButon}><View style={styles.hardwareBtnInner}/></TouchableOpacity>
            <TouchableOpacity style={styles.hardwareBtn} onPress={onSagButon}><View style={styles.hardwareBtnInner}/></TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ==================== MINI OYUNLAR ====================

// MİNİ OYUN 1: HAVUÇ YAKALA
function HavucYakala({ bunnyImg, onSuccess, onBack }) {
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0); // Kaçırılan mutluluk eksiltmek için
  const [isGameOver, setIsGameOver] = useState(false);
  const [items, setItems] = useState([]);
  
  const GAME_W = 260;
  const GAME_H = 300;
  const BUNNY_W = 60;
  
  // Tavşanın Y ekseni sabit en altta. X ekseninde dokunulan yere gider.
  const [bunnyX, setBunnyX] = useState(GAME_W / 2 - BUNNY_W/2);

  // Eşyaları Yarat
  useEffect(() => {
    if (isGameOver) return;
    
    let dropId = 0;
    const dropper = setInterval(() => {
        const type = Math.random() < 0.1 ? 'gold' : 'normal'; // %10 ihtimalle Altın havuç
        setItems(prev => [...prev, {
            id: dropId++,
            x: Math.random() * (GAME_W - 30),
            y: 0,
            type: type
        }]);
    }, 800);

    return () => clearInterval(dropper);
  }, [isGameOver]);

  // Oyun Döngüsü
  useEffect(() => {
     if (isGameOver) return;
     const FPS = setInterval(() => {
         setItems(prevItems => {
             let activeItems = [];
             let currentScore = score;
             let currentMissed = missed;
             
             prevItems.forEach(item => {
                 const newY = item.y + (item.type === 'normal' ? 6 : 9); // Altın havuç daha hızlı düşer
                 
                 // Çarpışma Testi (Tavşan X düzleminde yakalıyor mu)
                 const bunnyRect = { l: bunnyX, r: bunnyX + BUNNY_W, t: GAME_H - 70, b: GAME_H };
                 const itemRect = { l: item.x, r: item.x + 30, t: newY, b: newY + 30 };
                 
                 const collided = (itemRect.r > bunnyRect.l && itemRect.l < bunnyRect.r && itemRect.b > bunnyRect.t && itemRect.t < bunnyRect.b);
                 
                 if (collided) {
                     // Yakaladı
                     currentScore += (item.type === 'normal' ? 10 : 20); // Altın = 20 Puan
                 } else if (newY > GAME_H) {
                     // Kaçırdı ve yere düştü
                     if (item.type === 'normal') currentMissed += 1; // Altın kaçarsa ceza yok
                 } else {
                     // Düşmeye devam
                     activeItems.push({ ...item, y: newY });
                 }
             });
             
             setScore(currentScore);
             if (currentMissed !== missed) setMissed(currentMissed);
             
             return activeItems;
         });
     }, 30);
     return () => clearInterval(FPS);
  }, [isGameOver, bunnyX, score, missed]);

  // Zamanlayıcı
  const [timeLeft, setTimeLeft] = useState(30); // 30 sn oyun süresi
  useEffect(() => {
      if (isGameOver) return;
      const timer = setInterval(() => {
          setTimeLeft(t => {
              if (t <= 1) {
                  setIsGameOver(true);
                  return 0;
              }
              return t - 1;
          });
      }, 1000);
      return () => clearInterval(timer);
  }, [isGameOver]);

  const bitir = () => {
    // Para kazanma oranı: 10 puan = 1 Para (Örn: 300 puan = 30 Para)
    const kazanilanPara = Math.floor(score / 10);
    // Kazanılan tokluk
    const tokluk = Math.floor(score / 50); // Her 50 puan 1 birim tokluk artırır
    const mutluluk = -(Math.floor(missed / 3)); // Her 3 kaçan havuç 1 birim mutluluk düşürür
    onSuccess(score, kazanilanPara, tokluk, mutluluk);
    onBack();
  };

  if (isGameOver) {
      return (
        <View style={styles.screenContent}>
          <Text style={styles.titleText}>Görev Bitti! ⏱️</Text>
          <Text style={styles.levelText}>Yakalanan Puan: {score}</Text>
          <Text style={styles.levelText}>Kaçan Havuç: {missed}</Text>
          <TouchableOpacity style={styles.actionBtnBack} onPress={bitir}>
            <Text style={styles.btnText}>Topla & Çık</Text>
          </TouchableOpacity>
        </View>
      );
  }

  return (
      <View 
        style={{flex: 1, width: '100%', height: '100%', backgroundColor: '#E2F0CB', borderRadius: 16, overflow: 'hidden'}} 
        onStartShouldSetResponder={() => true}
        onResponderMove={(e) => {
            // Ekrana basılı tutup sağ sola kaydırma
            let locX = e.nativeEvent.locationX;
            setBunnyX(Math.max(0, Math.min(GAME_W - BUNNY_W, locX - BUNNY_W/2)));
        }}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', padding: 10}}>
            <Text style={{fontWeight: 'bold', fontSize: 16}}>⏱️ {timeLeft}s</Text>
            <Text style={{fontWeight: 'bold', fontSize: 16}}>🎯 {score}</Text>
        </View>
        
        {items.map(item => (
            <Text key={item.id} style={{position: 'absolute', left: item.x, top: item.y, fontSize: 24}}>
                {item.type === 'normal' ? '🥕' : '✨🥕'}
            </Text>
        ))}
        
        {/* Tavşan Sepeti Görevi Görüyor */}
        <Animated.Image source={bunnyImg} style={{position: 'absolute', left: bunnyX, bottom: 20, width: BUNNY_W, height: BUNNY_W}} resizeMode="contain" />
      </View>
  );
}

// MİNİ OYUN 2: HIZLI TIKLA
function HizliTikla({ bunnyImg, onSuccess, onBack }) {
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isStarted, setIsStarted] = useState(false);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
      let timer;
      if (isStarted && timeLeft > 0) {
          timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      } else if (timeLeft === 0) {
          setIsStarted(false); // Oyun bitti süresi doldu
      }
      return () => clearInterval(timer);
  }, [isStarted, timeLeft]);

  const onTavsanClick = () => {
      if (!isStarted && timeLeft === 10) setIsStarted(true); // Tıklandığında başlat
      
      if (timeLeft > 0) {
          setClicks(c => c + 1);
          // Hızlı tıklama tepkimesi
          scaleAnim.setValue(0.8);
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true
          }).start();
      }
  };

  const bitir = () => {
    // 5 tıklama 1 para olsun
    const kazanilanPara = Math.floor(clicks / 5);
    onSuccess(clicks * 2, kazanilanPara); // Puan = tıklamanın iki katı
    onBack();
  };

  if (timeLeft === 0) {
      return (
        <View style={styles.screenContent}>
          <Text style={styles.titleText}>Süre Doldu! ⏱️</Text>
          <Text style={styles.levelText}>Toplam Tıklama: {clicks} 👆</Text>
          <Text style={styles.levelText}>Kazanılan Para: 🪙{Math.floor(clicks / 5)}</Text>
          <TouchableOpacity style={styles.actionBtnBack} onPress={bitir}>
            <Text style={styles.btnText}>Topla & Çık</Text>
          </TouchableOpacity>
        </View>
      );
  }

  return (
    <View style={[styles.screenContent, {backgroundColor: '#FFECB3', borderRadius: 16}]}>
       { !isStarted && clicks === 0 ? (
           <Text style={styles.titleText}>Başlamak için tavşana tıkla!</Text>
       ) : (
           <Text style={styles.titleText}>Süre: {timeLeft}s</Text>
       )}
       
       <Text style={[styles.levelText, {fontSize: 30, marginVertical: 20}]}>👆 {clicks}</Text>
       
       <TouchableOpacity onPress={onTavsanClick} activeOpacity={0.9}>
          <Animated.Image source={bunnyImg} style={[{width: 120, height: 120}, {transform: [{scale: scaleAnim}]}]} resizeMode="contain" />
       </TouchableOpacity>
    </View>
  );
}

// ==================== DESTEK BİLEŞENLERİ ====================

const StatBar = ({label, value, color}) => (
  <View style={styles.statLine}>
    <Text style={styles.statLabel}>{label}:</Text>
    <View style={styles.barWrap}>
      <View style={[styles.barFill, {width: `${(value/10)*100}%`, backgroundColor: color}]} />
    </View>
  </View>
);

// ==================== STİLLER ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Off-white exterior bg
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceFrame: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_HEIGHT * 0.85,
    backgroundColor: '#C8A8E9', // Pastel mor
    borderRadius: 999, // Oval görünüm
    alignItems: 'center',
    paddingVertical: 40,
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    borderWidth: 8,
    borderColor: '#D4B8ED',
  },
  topHeart: {
    marginTop: -20,
    marginBottom: 20,
  },
  innerScreenContainer: {
    width: '75%',
    height: '55%',
    backgroundColor: '#555', // Screen bezel
    borderRadius: 24,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerScreen: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E2F0CB', // Pastel sarı-yeşil taban (Geri getirdik çünkğ bunny şeffaf)
    borderRadius: 16,
    overflow: 'hidden',
  },
  checkerBackground: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
    backgroundColor: '#F3FFE3',
  },
  overlayWhite: { 
     flex: 1, backgroundColor: 'rgba(255,255,255,0.2)'
  },
  decorativeIconsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 8,
    position: 'absolute',
    top: 0, width: '100%', zIndex: 10
  },
  decorativeIconsBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingBottom: 8,
    position: 'absolute',
    bottom: 0, width: '100%', zIndex: 10
  },
  actualContent: {
    flex: 1,
    marginTop: 35,
    marginBottom: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  physicalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '60%',
    marginTop: 40,
  },
  hardwareBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    elevation: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#EEE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  hardwareBtnInner: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#F8F8F8', opacity: 0.8
  },
  // Home Screen
  screenContent: {
    width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center'
  },
  levelText: {
    fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 10, alignSelf:'center'
  },
  titleText: {
    fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'center'
  },
  statsContainer: {
    width: '90%', padding: 5, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 10, marginBottom: 10
  },
  statLine: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 2
  },
  statLabel: {
    width: 60, fontSize: 10, color: '#555', fontWeight: 'bold'
  },
  barWrap: {
    flex: 1, height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden'
  },
  barFill: {
    height: '100%'
  },
  character: {
    fontSize: 60, marginVertical: 10
  },
  menuIcons: {
    flexDirection: 'row', justifyContent: 'space-around', width: '90%', marginTop: 20
  },
  menuIcon: {
    fontSize: 24, backgroundColor: 'rgba(255,255,255,0.8)', padding: 5, borderRadius: 10, overflow: 'hidden'
  },
  actionMessage: {
    fontSize: 14, color: '#FF6B6B', fontWeight: 'bold', marginVertical: 5
  },
  buttonList: {
    width: '80%', alignItems: 'center'
  },
  actionBtn: {
    backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginVertical: 5, width: '100%', alignItems: 'center',
    elevation: 2, borderColor: '#EEE', borderWidth: 1
  },
  actionBtnBack: {
    backgroundColor: '#FFECB3', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginVertical: 10, width: '100%', alignItems: 'center',
    elevation: 2, borderColor: '#EEE', borderWidth: 1
  },
  actionBtnDisabled: {
    backgroundColor: '#eee', opacity: 0.6
  },
  actionMessageAbsolute: {
    position: 'absolute',
    top: 50,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B6B',
    zIndex: 20,
  },
  btnText: {
    fontWeight: 'bold', color: '#555'
  },
  characterImg: {
    width: 100, height: 100, marginVertical: 10
  },
  characterImgSmall: {
    width: 60, height: 60, marginVertical: 10
  },
  // Mini oyunlar
  skyJumpScore: {
    position: 'absolute', top: 10, alignSelf: 'center', fontSize: 16, fontWeight: 'bold', color: '#fff', zIndex: 10
  },
  starGrid: {
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.5)', padding: 5, borderRadius: 10
  },
  starCell: {
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF', margin: 2, borderRadius: 5, elevation: 1
  }
});
