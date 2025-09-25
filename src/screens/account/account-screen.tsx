import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import RootScroll from '../../components/scroll-view'
import Header from '../../components/header-with-skip'
import AccountTabs from './account'
import { nav } from '../../helpers/common-functions'
import strings from '../../utils/strings'

const Account = ({navigation}: any) => {
  return (
    <RootScroll>
      <Header 
      title="Account"
      onback={() => navigation.goBack()}
      active={1}
      onSkip={() => {}}
      skippable={false}
      hastitle={true}
      />
      <AccountTabs navigation={navigation}/>
    </RootScroll>
  )
}

export default Account

const styles = StyleSheet.create({})