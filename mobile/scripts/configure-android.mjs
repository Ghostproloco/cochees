import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../android');
const main=join(root,'app/src/main');
const manifest=join(main,'AndroidManifest.xml');
let xml=await readFile(manifest,'utf8');
if(!xml.includes('android:name=".MainActivity"'))throw Error('Missing MainActivity');
xml=xml.replace(/<activity\b[^>]*android:name="\.MainActivity"[^>]*>/s,m=>{
 m=m.replace(/\sandroid:screenOrientation="[^"]*"/g,'');
 return m.replace(/>$/,' android:screenOrientation="sensorLandscape">');
});
xml=xml.replace(/<application\b[^>]*>/s,m=>m.replace(/\sandroid:allowBackup="[^"]*"/g,'').replace(/\sandroid:usesCleartextTraffic="[^"]*"/g,'').replace(/>$/,' android:allowBackup="false" android:usesCleartextTraffic="false">'));
xml=xml.replace(/android:icon="[^"]*"/,'android:icon="@mipmap/ic_launcher"').replace(/android:roundIcon="[^"]*"/,'android:roundIcon="@mipmap/ic_launcher_round"');
if(!xml.includes('android.permission.ACCESS_NETWORK_STATE'))xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" /></manifest>');
// v0.79: vibración (navigator.vibrate en el WebView la necesita) y avisos. La alarma exacta que trae el plugin se QUITA:
// Google Play solo la deja a despertadores y calendarios; los avisos del juego van con unos minutos de margen.
if(!xml.includes('xmlns:tools='))xml=xml.replace(/<manifest\b/,'<manifest xmlns:tools="http://schemas.android.com/tools"');
if(!xml.includes('android.permission.VIBRATE'))xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.VIBRATE" /></manifest>');
if(!xml.includes('android.permission.POST_NOTIFICATIONS'))xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.POST_NOTIFICATIONS" /></manifest>');
if(!xml.includes('SCHEDULE_EXACT_ALARM'))xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" /></manifest>');
await writeFile(manifest,xml);
const res=join(main,'res');
for(const dir of ['drawable','mipmap-anydpi-v26','mipmap-xxxhdpi','values'])await mkdir(join(res,dir),{recursive:true});
const branding=resolve(root,'../branding');
await cp(join(branding,'foreground.png'),join(res,'drawable/rr_foreground.png'));
for(const name of ['ic_launcher','ic_launcher_round']){
 for(const density of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']){await mkdir(join(res,'mipmap-'+density),{recursive:true});await cp(join(branding,'legacy-'+density+'.png'),join(res,'mipmap-'+density,name+'.png'))}
 await writeFile(join(res,'mipmap-anydpi-v26',name+'.xml'),`<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/rr_dark"/><foreground android:drawable="@drawable/rr_foreground"/><monochrome android:drawable="@drawable/rr_monochrome"/></adaptive-icon>`);
}
await writeFile(join(res,'drawable/rr_monochrome.xml'),`<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#FFFFFFFF" android:pathData="M34,60 A11,11 0,1 0,34 82 A11,11 0,1 0,34 60 Z M34,66 A5,5 0,1 1,34 76 A5,5 0,1 1,34 66 Z M77,34 A11,11 0,1 0,77 56 A11,11 0,1 0,77 34 Z M77,40 A5,5 0,1 1,77 50 A5,5 0,1 1,77 40 Z M24,56 L46,48 L58,34 L68,30 L74,44 L60,58 L44,68 L38,60 Z M40,24 A6.5,6.5 0,1 0,40 37 A6.5,6.5 0,1 0,40 24 Z M34,39 L44,38 L58,33 L59,37 L46,45 L38,51 L30,50 Z"/></vector>`);
// icono pequeño de las notificaciones (blanco, Android lo tiñe): la silueta de la moto del icono
await writeFile(join(res,'drawable/ic_stat_rr.xml'),`<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="108" android:viewportHeight="108"><group android:translateX="-2" android:translateY="-16" android:scaleX="1" android:scaleY="1"><path android:fillColor="#FFFFFFFF" android:pathData="M34,60 A11,11 0,1 0,34 82 A11,11 0,1 0,34 60 Z M34,66 A5,5 0,1 1,34 76 A5,5 0,1 1,34 66 Z M77,34 A11,11 0,1 0,77 56 A11,11 0,1 0,77 34 Z M77,40 A5,5 0,1 1,77 50 A5,5 0,1 1,77 40 Z M24,56 L46,48 L58,34 L68,30 L74,44 L60,58 L44,68 L38,60 Z M40,24 A6.5,6.5 0,1 0,40 37 A6.5,6.5 0,1 0,40 24 Z M34,39 L44,38 L58,33 L59,37 L46,45 L38,51 L30,50 Z"/></group></vector>`);
await writeFile(join(res,'drawable/rr_splash.xml'),`<layer-list xmlns:android="http://schemas.android.com/apk/res/android"><item android:drawable="@color/rr_dark"/><item android:width="180dp" android:height="180dp" android:gravity="center" android:drawable="@drawable/rr_foreground"/></layer-list>`);
await writeFile(join(res,'values/rr_brand.xml'),`<resources><color name="rr_dark">#05090E</color></resources>`);
const styles=join(res,'values/styles.xml');let theme=await readFile(styles,'utf8');
theme=theme.replace(/<item name="android:background">[^<]*<\/item>/g,'<item name="android:background">@drawable/rr_splash</item>');
theme=theme.replace(/<style name="AppTheme.NoActionBarLaunch"[^>]*>[\s\S]*?<\/style>/,`<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen"><item name="windowSplashScreenBackground">@color/rr_dark</item><item name="windowSplashScreenAnimatedIcon">@drawable/rr_foreground</item><item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item></style>`);
await writeFile(styles,theme);
const variables=join(root,'variables.gradle');
let v=await readFile(variables,'utf8');
for(const k of ['compileSdkVersion','targetSdkVersion']){
 if(!new RegExp(k+'\\s*=\\s*\\d+').test(v))throw Error('Missing SDK setting '+k);
 v=v.replace(new RegExp(k+'\\s*=\\s*\\d+'),k+' = 36');
}
await writeFile(variables,v);
const gradle=join(root,'app/build.gradle');
let g=await readFile(gradle,'utf8');
if(!/versionCode\s+\d+/.test(g)||!/versionName\s+["'][^"']+["']/.test(g))throw Error('Unexpected Gradle template');
const code=Number(process.env.RR_VERSION_CODE||1);
if(!Number.isSafeInteger(code)||code<1||code>2100000000)throw Error('Invalid version code');
g=g.replace(/versionCode\s+\d+/, 'versionCode '+code).replace(/versionName\s+["'][^"']+["']/, 'versionName "1.0.'+code+'"');
// Firma de publicación: SOLO si existe un keystore.properties privado (ruta en RR_KEYSTORE_PROPERTIES, fuera del repositorio).
// Formato: storeFile=/ruta/upload.jks storePassword=... keyAlias=upload keyPassword=...  Nunca se imprime ni se copia.
if(!g.includes('rrReleaseSigning')){
 g=g.replace(/android\s*\{/,`android {
    def rrProps = new Properties()
    def rrPropsPath = System.getenv('RR_KEYSTORE_PROPERTIES')
    def rrReleaseSigning = rrPropsPath && new File(rrPropsPath).exists()
    if (rrReleaseSigning) { new File(rrPropsPath).withInputStream { rrProps.load(it) } }
    signingConfigs {
        if (rrReleaseSigning) {
            release {
                storeFile file(rrProps['storeFile'])
                storePassword rrProps['storePassword']
                keyAlias rrProps['keyAlias']
                keyPassword rrProps['keyPassword']
            }
        }
    }`);
 g=g.replace(/buildTypes\s*\{\s*release\s*\{/,m=>m+`\n            if (rrReleaseSigning) { signingConfig signingConfigs.release }`);
 if(!g.includes('signingConfig signingConfigs.release'))throw Error('Could not add release signing');
}
await writeFile(gradle,g);
console.log('Android: API 36, horizontal, sin http, versión',code);


await cp(resolve(root,'../native/MainActivity.java'),join(main,'java/com/ricjuram/redlinerush/MainActivity.java'));
