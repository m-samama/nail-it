import React, {useContext, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import generalStyles from '../assets/styles/generalStyles';
import instructions1 from '../assets/images/instructions1.png';
import instructions2 from '../assets/images/instructions2.png';
import instructions3 from '../assets/images/instructions3.png';
import {UserContext} from '../context/UserContext';
import {updateUserHasSeenInstructions} from '../utils/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
const InstructionsScreen = ({navigation}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const {user, setUser} = useContext(UserContext);
  const {t} = useTranslation();
  console.log(user);
  const steps = [
    {
      image: instructions1,
      title: t('Instructions.get_inspired'),
    },
    {
      image: instructions2,
      title: t('Instructions.see_a_look'),
    },
    {
      image: instructions3,
      title: t('Instructions.come_back'),
    },
  ];

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prevStep => prevStep + 1);
    } else {
      try {
        const success = await updateUserHasSeenInstructions(user.id);
        if (success) {
          setUser(prevUser => ({...prevUser, hasSeenInstructions: true}));
          navigation.replace('Main');
        }
      } catch (error) {
        console.log('Error updating Firestore:', error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.topContainer]}>
        <Image
          source={steps[currentStep].image}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
      <View style={[styles.bottomContainer, generalStyles.marginTopLG]}>
        <Text
          style={[
            generalStyles.instructions,
            generalStyles.marginBtmMD,
            getTextStyle(),
          ]}>
          {steps[currentStep].title}
        </Text>
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.smallestButton,
          ]}
          onPress={handleNext}>
          <Text style={[generalStyles.buttonText, getTextStyle()]}>
            {currentStep === steps.length - 1
              ? t('Instructions.lets_begin')
              : t('Instructions.next')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topContainer: {
    flex: 0.5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bottomContainer: {
    flex: 0.5,
    paddingHorizontal: 20,
    textAlign: 'center',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
});

export default InstructionsScreen;
