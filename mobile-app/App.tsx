import React, { useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Image, Platform, Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const BASE = "https://blackswantutorials.in";
const TABS = [
  { label: "Home", icon: "⌂", url: BASE + "/" },
  { label: "Calendar", icon: "▦", url: BASE + "/calendar.html" },
  { label: "Paper Trade", icon: "↗", url: BASE + "/paper-trading.html" },
  { label: "Learn", icon: "▤", url: BASE + "/student-dashboard.html" },
  { label: "News", icon: "◷", url: BASE + "/finance-news.html" },
];

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [active, setActive] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [webKey, setWebKey] = useState(0);

  React.useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack) { webViewRef.current?.goBack(); return true; }
      if (active !== 0) { setActive(0); return true; }
      return false;
    });
    return () => sub.remove();
  }, [active, canGoBack]);

  const selected = TABS[active];
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor="#080A0F" />
      <View style={styles.header}>
        <Image source={{ uri: "https://blackswantutorials.in/assets/blackswan-logo.webp" }} style={styles.brandLogo} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>BLACKSWAN</Text>
          <Text style={styles.subtitle}>TRADING ACADEMY</Text>
        </View>
        <View style={styles.live}><View style={styles.dot}/><Text style={styles.liveText}>ONLINE</Text></View>
      </View>
      <View style={styles.web}>
        <WebView
          ref={webViewRef}
          key={selected.url + webKey}
          source={{ uri: selected.url }}
          onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
          startInLoadingState
          renderLoading={() => <View style={styles.loading}><ActivityIndicator color="#D6B15E" size="large"/><Text style={styles.loadingText}>Loading BLACKSWAN…</Text></View>}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          setSupportMultipleWindows={false}
          originWhitelist={["https://*"]}
          onShouldStartLoadWithRequest={(request) => request.url.startsWith("https://blackswantutorials.in") || request.url.startsWith("https://www.blackswantutorials.in")}
        />
      </View>
      <View style={styles.tabs}>
        {TABS.map((tab, index) => {
          const isActive = index === active;
          return (
            <Pressable key={tab.label} accessibilityRole="button" accessibilityLabel={tab.label} onPress={() => { setActive(index); setWebKey((v) => v + 1); }} style={styles.tab}>
              <Text style={[styles.tabIcon, isActive && styles.activeText]}>{tab.icon}</Text>
              <Text numberOfLines={1} style={[styles.tabLabel, isActive && styles.activeText]}>{tab.label}</Text>
              {isActive && <View style={styles.activeLine}/>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#080A0F"},
  header:{height:62,flexDirection:"row",alignItems:"center",paddingHorizontal:16,borderBottomWidth:1,borderBottomColor:"#272319",gap:11},
  brandLogo:{width:44,height:44,borderRadius:9,backgroundColor:"#FFFFFF"},
  brand:{color:"#F6F1E5",fontWeight:"900",fontSize:15,letterSpacing:2},
  subtitle:{color:"#B79A5A",fontSize:9,letterSpacing:2,fontWeight:"700",marginTop:2},
  live:{flexDirection:"row",alignItems:"center",gap:6,borderWidth:1,borderColor:"#31533C",paddingHorizontal:9,paddingVertical:6,borderRadius:20},
  dot:{width:6,height:6,borderRadius:3,backgroundColor:"#69C783"},
  liveText:{fontSize:9,color:"#9ED8A9",fontWeight:"800",letterSpacing:1},
  web:{flex:1,backgroundColor:"#080A0F"},
  loading:{flex:1,backgroundColor:"#080A0F",alignItems:"center",justifyContent:"center",gap:12},
  loadingText:{color:"#D6B15E",fontSize:12,letterSpacing:1},
  tabs:{height:66,flexDirection:"row",backgroundColor:"#0D1017",borderTopWidth:1,borderTopColor:"#30291C",paddingHorizontal:3},
  tab:{flex:1,alignItems:"center",justifyContent:"center",gap:3,position:"relative"},
  tabIcon:{color:"#8D8A82",fontSize:19,fontWeight:"700"},
  tabLabel:{color:"#8D8A82",fontSize:9,fontWeight:"700"},
  activeText:{color:"#D6B15E"},
  activeLine:{position:"absolute",top:0,width:25,height:2,backgroundColor:"#D6B15E",borderBottomLeftRadius:2,borderBottomRightRadius:2}
});
