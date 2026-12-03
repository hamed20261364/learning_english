import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

// بخش‌های اصلی برنامه
const sections = [
  { id: 'vocabulary', title: 'آموزش لغات', subtitle: 'Vocabulary', icon: '📚', color: '#EAF2FF' },
  { id: 'grammar', title: 'آموزش گرامر', subtitle: 'Grammar', icon: '📝', color: '#F2ECFF' },
  { id: 'speaking', title: 'مکالمه', subtitle: 'Speaking', icon: '🗣️', color: '#E8F8F1' },
  { id: 'listening', title: 'تلفظ و شنیدار', subtitle: 'Listening', icon: '🎧', color: '#FFF3E6' },
  { id: 'exams', title: 'آزمون‌ها', subtitle: 'Exams', icon: '📋', color: '#FFEDEF' },
  { id: 'progress', title: 'پیشرفت تحصیلی', subtitle: 'Progress', icon: '📊', color: '#E8F7FA' },
];

// سطوح کتاب 504
const levels = [
  { id: 'level1', title: 'سطح اول', subtitle: 'Level 1', icon: '🌱' },
  { id: 'level2', title: 'سطح دوم', subtitle: 'Level 2', icon: '🌿' },
  { id: 'level3', title: 'سطح سوم', subtitle: 'Level 3', icon: '🌳' },
];

// درس‌های کتاب 504
const lessons = Array.from({ length: 42 }, (_, index) => ({
  id: index + 1,
  title: `درس ${index + 1}`,
  subtitle: `Lesson ${index + 1}`,
  wordCount: 12,
}));

// سطوح کتاب 1001
const levels1001 = [
  { id: 'words1001_level1', title: 'سطح اول', subtitle: 'Level 1', icon: '🌱' },
  { id: 'words1001_level2', title: 'سطح دوم', subtitle: 'Level 2', icon: '🌿' },
  { id: 'words1001_level3', title: 'سطح سوم', subtitle: 'Level 3', icon: '🌳' },
];

// درس‌های کتاب 1001
const lessons1001 = Array.from({ length: 51 }, (_, index) => ({
  id: index + 1,
  title: `درس ${index + 1}`,
  subtitle: `Lesson ${index + 1}`,
  wordCount: 20,
}));

export default function HomeScreen() {
  type RegisteredUser = {
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
  };

  type UserSession = {
    firstName: string;
    lastName: string;
    phone: string;
  };

  const USERS_KEY = 'englishAcademyUsers';
  const SESSION_KEY = 'englishAcademySession';

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [selectedLessonId1001, setSelectedLessonId1001] = useState<number | null>(null);

  // بارگذاری کاربران و نشست از حافظه
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedUsers = await AsyncStorage.getItem(USERS_KEY);
        if (savedUsers) {
          setRegisteredUsers(JSON.parse(savedUsers));
        }

        const savedSession = await AsyncStorage.getItem(SESSION_KEY);
        if (savedSession) {
          setCurrentUser(JSON.parse(savedSession));
        }
      } catch (error) {
        console.log('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const normalizePhone = (value: string) => value.replace(/\D/g, '');

  const handleRegister = async () => {
    const cleanPhone = normalizePhone(phone);

    if (!firstName.trim() || !lastName.trim() || !cleanPhone || !password.trim()) {
      setAuthMessage('لطفاً تمام فیلدها را تکمیل کنید.');
      return;
    }

    if (cleanPhone.length !== 11 || !cleanPhone.startsWith('09')) {
      setAuthMessage('شماره موبایل باید با 09 شروع شود و 11 رقم داشته باشد.');
      return;
    }

    if (password.length < 6) {
      setAuthMessage('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    if (registeredUsers.some(user => user.phone === cleanPhone)) {
      setAuthMessage('این شماره قبلاً ثبت‌نام کرده است.');
      return;
    }

    const newUser: RegisteredUser = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: cleanPhone,
      password: password,
    };

    const updatedUsers = [...registeredUsers, newUser];

    const session: UserSession = {
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      phone: newUser.phone,
    };

    try {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));

      setRegisteredUsers(updatedUsers);
      setCurrentUser(session);
      setAuthMessage('');
      setPassword('');
      setActiveSection(null);
    } catch {
      setAuthMessage('ذخیره اطلاعات انجام نشد.');
    }
  };

  const handleLogin = async () => {
    const cleanPhone = normalizePhone(phone);

    if (!cleanPhone || !password.trim()) {
      setAuthMessage('لطفاً شماره موبایل و رمز عبور را وارد کنید.');
      return;
    }

    if (cleanPhone.length !== 11 || !cleanPhone.startsWith('09')) {
      setAuthMessage('شماره موبایل معتبر نیست.');
      return;
    }

    const user = registeredUsers.find(item => item.phone === cleanPhone);

    if (!user) {
      setAuthMessage('این شماره موبایل ثبت‌نام نکرده است.');
      return;
    }

    if (user.password !== password) {
      setAuthMessage('رمز عبور اشتباه است.');
      return;
    }

    const session: UserSession = {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
    };

    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setCurrentUser(session);
      setAuthMessage('');
      setPassword('');
      setActiveSection(null);
    } catch {
      setAuthMessage('ذخیره وضعیت ورود انجام نشد.');
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.log(error);
    }

    setCurrentUser(null);
    setActiveSection(null);
    setSelectedLessonId(null);
    setSelectedLessonId1001(null);
    setAuthMode('login');
    setPhone('');
    setPassword('');
    setAuthMessage('');
  };

  const selectedLevel = levels.find(item => item.id === activeSection);
  const selectedLevel1001 = levels1001.find(item => item.id === activeSection);
  const selected = sections.find(item => item.id === activeSection);
  const selectedLesson = lessons.find(lesson => lesson.id === selectedLessonId);
  const selectedLesson1001 = lessons1001.find(lesson => lesson.id === selectedLessonId1001);

  const levelLessons = selectedLevel
    ? lessons.filter(lesson => {
        if (selectedLevel.id === 'level1') return lesson.id >= 1 && lesson.id <= 14;
        if (selectedLevel.id === 'level2') return lesson.id >= 15 && lesson.id <= 28;
        return lesson.id >= 29 && lesson.id <= 42;
      })
    : [];

  const levelLessons1001 = selectedLevel1001
    ? lessons1001.filter(lesson => {
        if (selectedLevel1001.id === 'words1001_level1') return lesson.id >= 1 && lesson.id <= 17;
        if (selectedLevel1001.id === 'words1001_level2') return lesson.id >= 18 && lesson.id <= 34;
        return lesson.id >= 35 && lesson.id <= 51;
      })
    : [];

  const goBack = () => {
    setSelectedLessonId(null);
    setActiveSection('vocabulary');
  };

  const backToLevels = () => {
    setSelectedLessonId(null);
    setActiveSection('book504');
  };

  const goBack1001 = () => {
    setSelectedLessonId1001(null);
    setActiveSection('vocabulary');
  };

  const backToLevels1001 = () => {
    setSelectedLessonId1001(null);
    setActiveSection('book1001');
  };

  const renderBackButton = (action: () => void) => (
    <Pressable style={styles.backButton} onPress={action}>
      <Text style={styles.backText}>→ بازگشت</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.content}>
        {!currentUser ? (
          <View style={styles.authContainer}>
            <View style={styles.authHeader}>
              <Text style={styles.authLogo}>📚</Text>
              <Text style={styles.authTitle}>آکادمی زبان انگلیسی</Text>
              <Text style={styles.authSubtitle}>به مسیر یادگیری خود خوش آمدید</Text>
            </View>

            <View style={styles.authCard}>
              <Text style={styles.authCardTitle}>
                {authMode === 'login' ? 'ورود به حساب کاربری' : 'ایجاد حساب کاربری'}
              </Text>

              {authMode === 'register' && (
                <>
                  <Text style={styles.inputLabel}>نام</Text>
                  <TextInput
                    style={styles.authInput}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="نام خود را وارد کنید"
                    textAlign="right"
                  />

                  <Text style={styles.inputLabel}>نام خانوادگی</Text>
                  <TextInput
                    style={styles.authInput}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="نام خانوادگی خود را وارد کنید"
                    textAlign="right"
                  />
                </>
              )}

              <Text style={styles.inputLabel}>شماره موبایل</Text>
              <View style={styles.phoneContainer}>
                <TextInput
                  style={styles.phoneInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="09123456789"
                  keyboardType="phone-pad"
                  maxLength={11}
                  textAlign="right"
                />
                <Text style={styles.phoneIcon}>📱</Text>
              </View>

              <Text style={styles.inputLabel}>رمز عبور</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="حداقل ۶ کاراکتر"
                  secureTextEntry={!showPassword}
                  textAlign="right"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  <Text style={styles.passwordToggle}>
                    {showPassword ? '🙈' : '👁️'}
                  </Text>
                </Pressable>
              </View>

              {!!authMessage && <Text style={styles.authError}>{authMessage}</Text>}

              <Pressable
                style={styles.authPrimaryButton}
                onPress={authMode === 'login' ? handleLogin : handleRegister}
              >
                <Text style={styles.authPrimaryButtonText}>
                  {authMode === 'login' ? 'ورود آزمایشی' : 'ثبت‌نام آزمایشی'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthMessage('');
                }}
                style={styles.authSwitchButton}
              >
                <Text style={styles.authSwitchText}>
                  {authMode === 'login'
                    ? 'حساب کاربری ندارید؟ ثبت‌نام کنید'
                    : 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.authNotice}>
              نسخه آزمایشی: فعلاً پیامک ارسال نمی‌شود و اطلاعات حساب روی سرور ذخیره نمی‌شود.
            </Text>
          </View>
        ) : (
          <>
            {/* سربرگ */}
            <View style={styles.header}>
              <View>
                <Text style={styles.smallTitle}>به آکادمی خوش آمدید</Text>
                <Text style={styles.mainTitle}>آکادمی زبان انگلیسی</Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Pressable
  style={({ pressed }) => [
    styles.profile,
    pressed && { opacity: 0.7 },
    { cursor: 'pointer' } as any,
  ]}
  onPress={() => {
    console.log('Profile button pressed');
    setActiveSection('profile');
  }}
>
  <Text style={{ fontSize: 25 }}>👤</Text>
</Pressable>

                <Pressable style={styles.headerLogoutButton} onPress={handleLogout}>
                  <Text style={styles.headerLogoutButtonText}>خروج</Text>
                </Pressable>
              </View>
            </View>

            {/* پروفایل */}
            {activeSection === 'profile' && (
              <View>
                {renderBackButton(() => setActiveSection(null))}
                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>👤</Text>
                  <Text style={styles.detailTitle}>پروفایل کاربری</Text>
                  <Text style={styles.detailSubtitle}>اطلاعات حساب آزمایشی</Text>

                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonInfoText}>نام: {currentUser.firstName}</Text>
                    <Text style={styles.lessonInfoText}>نام خانوادگی: {currentUser.lastName}</Text>
                    <Text style={styles.lessonInfoText}>شماره موبایل: {currentUser.phone}</Text>
                  </View>

                  <Pressable style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutButtonText}>خروج از حساب</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* صفحه اصلی */}
            {activeSection === null && (
              <>
                <View style={styles.welcomeCard}>
                  <Text style={styles.welcomeTitle}>یادگیری زبان انگلیسی</Text>
                  <Text style={styles.welcomeText}>
                    هر روز یک قدم به تسلط بر زبان انگلیسی نزدیک‌تر شوید.
                  </Text>
                  <Text style={styles.welcomeIcon}>🌍</Text>
                </View>

                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>بخش‌های آموزشی</Text>
                  <Text style={styles.sectionCaption}>مسیر یادگیری شما</Text>
                </View>

                <View style={styles.grid}>
                  {sections.map(item => (
                    <Pressable
                      key={item.id}
                      style={({ pressed }) => [
                        styles.sectionCard,
                        { backgroundColor: item.color },
                        pressed && { opacity: 0.75 },
                      ]}
                      onPress={() => setActiveSection(item.id)}
                    >
                      <Text style={styles.cardIcon}>{item.icon}</Text>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                      <Text style={styles.cardArrow}>←</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.futureCard}>
                  <Text style={styles.futureTitle}>امکانات بیشتر در آینده</Text>
                  <Text style={styles.futureText}>
                    کلاس‌های آنلاین، هوش مصنوعی، دوره‌های آموزشی و امکانات جدید
                  </Text>
                </View>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>English Academy © 2026</Text>
                </View>
              </>
            )}

            {/* آموزش لغات */}
            {activeSection === 'vocabulary' && (
              <View>
                {renderBackButton(() => setActiveSection(null))}
                <Text style={styles.pageTitle}>آموزش لغات انگلیسی</Text>
                <Text style={styles.pageSubtitle}>کتاب مورد نظر خود را انتخاب کنید</Text>

                <Pressable
                  style={({ pressed }) => [styles.bookCard, pressed && { opacity: 0.8 }]}
                  onPress={() => setActiveSection('book504')}
                >
                  <Text style={{ fontSize: 70, marginBottom: 12 }}>📘</Text>
                  <Text style={styles.bookTitle}>504 واژه ضروری</Text>
                  <Text style={styles.bookSubtitle}>504 Absolutely Essential Words</Text>
                  <Text style={styles.bookDescription}>
                    آموزش لغات، معانی فارسی و تمرین‌های آموزشی
                  </Text>
                  <Text style={styles.cardArrow}>←</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.bookCard,
                    styles.book1001,
                    pressed && { opacity: 0.8 },
                  ]}
                  onPress={() => setActiveSection('book1001')}
                >
                  <Text style={{ fontSize: 70, marginBottom: 12 }}>📗</Text>
                  <Text style={styles.bookTitle}>1001 واژه</Text>
                  <Text style={styles.bookSubtitle}>1001 Words</Text>
                  <Text style={styles.bookDescription}>
                    مجموعه لغات انگلیسی و معانی فارسی
                  </Text>
                  <Text style={styles.cardArrow}>←</Text>
                </Pressable>
              </View>
            )}

            {/* کتاب 504 */}
            {activeSection === 'book504' && (
              <View>
                {renderBackButton(goBack)}
                <View style={styles.detailCard}>
                  <Text style={{ fontSize: 70, marginBottom: 12 }}>📘</Text>
                  <Text style={styles.detailTitle}>504 واژه ضروری</Text>
                  <Text style={styles.detailSubtitle}>504 Absolutely Essential Words</Text>
                  <Text style={styles.description}>سطح آموزشی مورد نظر خود را انتخاب کنید.</Text>
                </View>

                <Text style={styles.sectionTitle}>انتخاب سطح</Text>
                {levels.map(level => (
                  <Pressable
                    key={level.id}
                    style={styles.levelCard}
                    onPress={() => {
                      setSelectedLessonId(null);
                      setActiveSection(level.id);
                    }}
                  >
                    <Text style={styles.levelIcon}>{level.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.levelTitle}>{level.title}</Text>
                      <Text style={styles.levelSubtitle}>{level.subtitle}</Text>
                    </View>
                    <Text style={styles.levelArrow}>←</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* درس‌های سطح 504 */}
            {selectedLevel && !selectedLesson && (
              <View>
                {renderBackButton(backToLevels)}
                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>{selectedLevel.icon}</Text>
                  <Text style={styles.detailTitle}>{selectedLevel.title}</Text>
                  <Text style={styles.detailSubtitle}>{selectedLevel.subtitle}</Text>
                  <Text style={styles.description}>درس مورد نظر خود را انتخاب کنید.</Text>
                  <Text style={styles.comingSoon}>۱۴ درس آموزشی در این سطح</Text>
                </View>

                <Text style={styles.sectionTitle}>فهرست درس‌ها</Text>
                {levelLessons.map(lesson => (
                  <Pressable
                    key={lesson.id}
                    style={({ pressed }) => [styles.levelCard, pressed && { opacity: 0.7 }]}
                    onPress={() => setSelectedLessonId(lesson.id)}
                  >
                    <View style={styles.lessonNumber}>
                      <Text style={styles.lessonNumberText}>{lesson.id}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.levelTitle}>{lesson.title}</Text>
                      <Text style={styles.levelSubtitle}>
                        {lesson.subtitle} · {lesson.wordCount} واژه
                      </Text>
                    </View>
                    <Text style={styles.levelArrow}>←</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* صفحه درس 504 */}
            {selectedLevel && selectedLesson && (
              <View>
                <Pressable style={styles.backButton} onPress={() => setSelectedLessonId(null)}>
                  <Text style={styles.backText}>→ بازگشت به فهرست درس‌ها</Text>
                </Pressable>

                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>📖</Text>
                  <Text style={styles.detailTitle}>{selectedLesson.title}</Text>
                  <Text style={styles.detailSubtitle}>{selectedLesson.subtitle}</Text>
                  <Text style={styles.description}>
                    شما وارد {selectedLesson.title} از {selectedLevel.title} شده‌اید.
                  </Text>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonInfoText}>
                      تعداد واژه‌ها: {selectedLesson.wordCount}
                    </Text>
                    <Text style={styles.lessonInfoText}>
                      محتوای آموزشی این درس در مرحله بعد اضافه خواهد شد.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* کتاب 1001 */}
            {activeSection === 'book1001' && (
              <View>
                {renderBackButton(goBack1001)}
                <View style={styles.detailCard}>
                  <Text style={{ fontSize: 70, marginBottom: 12 }}>📗</Text>
                  <Text style={styles.detailTitle}>1001 واژه</Text>
                  <Text style={styles.detailSubtitle}>1001 Words</Text>
                  <Text style={styles.description}>سطح آموزشی مورد نظر خود را انتخاب کنید.</Text>
                </View>

                <Text style={styles.sectionTitle}>انتخاب سطح</Text>
                {levels1001.map(level => (
                  <Pressable
                    key={level.id}
                    style={styles.levelCard}
                    onPress={() => {
                      setSelectedLessonId1001(null);
                      setActiveSection(level.id);
                    }}
                  >
                    <Text style={styles.levelIcon}>{level.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.levelTitle}>{level.title}</Text>
                      <Text style={styles.levelSubtitle}>{level.subtitle}</Text>
                      <Text style={styles.levelSubtitle}>۱۷ درس آموزشی</Text>
                    </View>
                    <Text style={styles.levelArrow}>←</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* درس‌های سطح 1001 */}
            {selectedLevel1001 && !selectedLesson1001 && (
              <View>
                {renderBackButton(backToLevels1001)}
                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>{selectedLevel1001.icon}</Text>
                  <Text style={styles.detailTitle}>{selectedLevel1001.title}</Text>
                  <Text style={styles.detailSubtitle}>{selectedLevel1001.subtitle}</Text>
                  <Text style={styles.description}>درس مورد نظر خود را انتخاب کنید.</Text>
                  <Text style={styles.comingSoon}>۱۷ درس آموزشی در این سطح</Text>
                </View>

                <Text style={styles.sectionTitle}>فهرست درس‌ها</Text>
                {levelLessons1001.map(lesson => (
                  <Pressable
                    key={lesson.id}
                    style={({ pressed }) => [styles.levelCard, pressed && { opacity: 0.7 }]}
                    onPress={() => setSelectedLessonId1001(lesson.id)}
                  >
                    <View style={styles.lessonNumber}>
                      <Text style={styles.lessonNumberText}>{lesson.id}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.levelTitle}>{lesson.title}</Text>
                      <Text style={styles.levelSubtitle}>
                        {lesson.subtitle} · {lesson.wordCount} واژه
                      </Text>
                    </View>
                    <Text style={styles.levelArrow}>←</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* صفحه درس 1001 */}
            {selectedLevel1001 && selectedLesson1001 && (
              <View>
                <Pressable
                  style={styles.backButton}
                  onPress={() => setSelectedLessonId1001(null)}
                >
                  <Text style={styles.backText}>→ بازگشت به فهرست درس‌ها</Text>
                </Pressable>

                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>📖</Text>
                  <Text style={styles.detailTitle}>{selectedLesson1001.title}</Text>
                  <Text style={styles.detailSubtitle}>{selectedLesson1001.subtitle}</Text>
                  <Text style={styles.description}>
                    شما وارد {selectedLesson1001.title} از {selectedLevel1001.title} شده‌اید.
                  </Text>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonInfoText}>
                      تعداد واژه‌ها: {selectedLesson1001.wordCount}
                    </Text>
                    <Text style={styles.lessonInfoText}>
                      محتوای آموزشی این درس در مرحله بعد اضافه خواهد شد.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* سایر بخش‌ها */}
            {selected && activeSection !== 'vocabulary' && (
              <View>
                {renderBackButton(() => setActiveSection(null))}
                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>{selected.icon}</Text>
                  <Text style={styles.detailTitle}>{selected.title}</Text>
                  <Text style={styles.detailSubtitle}>{selected.subtitle}</Text>
                  <Text style={styles.description}>
                    به بخش {selected.title} خوش آمدید.{'\n'}
                    محتوای آموزشی این قسمت در مراحل بعدی طراحی خواهد شد.
                  </Text>
                  <Text style={styles.comingSoon}>به‌زودی...</Text>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 25,
    paddingBottom: 25,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  authLogo: {
    fontSize: 68,
    marginBottom: 16,
    backgroundColor: '#E4ECFA',
    borderRadius: 28,
    padding: 18,
  },
  authTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#193B64',
    textAlign: 'center',
  },
  authSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 24,
  },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 25,
    borderWidth: 1,
    borderColor: '#E5ECF5',
    shadowColor: '#193B64',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  authCardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#193B64',
    textAlign: 'center',
    marginBottom: 25,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#43566E',
    textAlign: 'right',
    marginBottom: 9,
    marginTop: 12,
  },
  authInput: {
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#DCE5F0',
    borderRadius: 16,
    minHeight: 56,
    paddingHorizontal: 16,
    color: '#193B64',
    fontSize: 15,
  },
  authError: {
    color: '#C0392B',
    textAlign: 'right',
    fontSize: 13,
    marginTop: 14,
    lineHeight: 23,
    backgroundColor: '#FFF1F0',
    padding: 10,
    borderRadius: 10,
  },
  authPrimaryButton: {
    backgroundColor: '#193B64',
    borderRadius: 16,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    shadowColor: '#193B64',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  authPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  authSwitchButton: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  authSwitchText: {
    color: '#2865A6',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 25,
  },
  authNotice: {
    color: '#8290A5',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 20,
    paddingHorizontal: 10,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#DCE5F0',
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: 12,
  },
  passwordInput: {
    flex: 1,
    color: '#193B64',
    fontSize: 15,
    paddingHorizontal: 8,
  },
  passwordToggle: {
    fontSize: 22,
    paddingHorizontal: 8,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#DCE5F0',
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: 12,
  },
  phoneInput: {
    flex: 1,
    color: '#193B64',
    fontSize: 15,
    paddingHorizontal: 8,
  },
  phoneIcon: {
    fontSize: 20,
    paddingHorizontal: 12,
    marginLeft: 4,
  },
  logoutButton: {
    backgroundColor: '#FDECEC',
    borderRadius: 12,
    padding: 15,
    width: '100%',
    alignItems: 'center',
    marginTop: 22,
  },
  logoutButtonText: {
    color: '#B42318',
    fontWeight: 'bold',
    fontSize: 15,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  smallTitle: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'right',
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#17365D',
    textAlign: 'right',
    marginTop: 5,
  },
  profile: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E4ECFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeCard: {
    backgroundColor: '#193B64',
    borderRadius: 20,
    padding: 24,
    marginBottom: 30,
    minHeight: 155,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  welcomeText: {
    color: '#DCE8F8',
    fontSize: 14,
    textAlign: 'right',
    marginTop: 12,
    lineHeight: 25,
  },
  welcomeIcon: {
    fontSize: 30,
    textAlign: 'left',
    marginTop: 8,
  },
  sectionHeading: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#243B53',
    textAlign: 'right',
    marginBottom: 12,
  },
  sectionCaption: {
    color: '#8290A5',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sectionCard: {
    width: '48.5%',
    minHeight: 145,
    borderRadius: 16,
    padding: 15,
    marginBottom: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 29,
    marginBottom: 9,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#243B53',
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },
  cardArrow: {
    fontSize: 17,
    color: '#64748B',
    marginTop: 7,
  },
  futureCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B9DCCB',
    borderStyle: 'dashed',
    borderRadius: 15,
    padding: 20,
    marginTop: 12,
  },
  futureTitle: {
    color: '#167747',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  futureText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 8,
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  footerText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  backButton: {
    backgroundColor: '#E4ECFA',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  backText: {
    color: '#193B64',
    fontWeight: 'bold',
    textAlign: 'right',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#193B64',
    textAlign: 'center',
    marginBottom: 8,
  },
  pageSubtitle: {
    color: '#718096',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 22,
  },
  bookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bookTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#193B64',
    marginTop: 8,
  },
  bookSubtitle: {
    fontSize: 13,
    color: '#718096',
    marginTop: 5,
  },
  bookDescription: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 12,
    textAlign: 'center',
  },
  book1001: {
    backgroundColor: '#EDF8F2',
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
  },
  detailIcon: {
    fontSize: 55,
    marginBottom: 20,
  },
  detailTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#193B64',
    textAlign: 'center',
  },
  detailSubtitle: {
    fontSize: 14,
    color: '#8290A5',
    marginTop: 8,
  },
  description: {
    fontSize: 15,
    color: '#526477',
    textAlign: 'center',
    lineHeight: 30,
    marginTop: 25,
  },
  comingSoon: {
    color: '#167747',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  levelCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  levelIcon: {
    fontSize: 30,
    marginLeft: 15,
  },
  levelTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#193B64',
    textAlign: 'right',
  },
  levelSubtitle: {
    fontSize: 12,
    color: '#8290A5',
    marginTop: 4,
    textAlign: 'right',
  },
  levelArrow: {
    fontSize: 22,
    color: '#64748B',
    marginRight: 12,
  },
  lessonNumber: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EAF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  lessonNumberText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#193B64',
  },
  lessonInfo: {
    width: '100%',
    backgroundColor: '#F1F5FB',
    borderRadius: 14,
    padding: 16,
    marginTop: 25,
  },
  lessonInfoText: {
    fontSize: 14,
    color: '#526477',
    textAlign: 'center',
    lineHeight: 28,
  },
  headerLogoutButton: {
    backgroundColor: '#193B64',
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});