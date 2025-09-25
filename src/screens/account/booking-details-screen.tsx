import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import RootScroll from '../../components/scroll-view'
import Header from '../../components/header-with-skip'
import BookingDetailsComponent from '../station-details/booking-details'

const BookingDetails = () => {
  return (
    <RootScroll>
      <Header
        onback={() => {}}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Booking Details'}
      />
      <BookingDetailsComponent/>
    </RootScroll>
  )
}

export default BookingDetails

const styles = StyleSheet.create({})