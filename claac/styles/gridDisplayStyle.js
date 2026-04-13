import { StyleSheet } from "react-native";


export const styles = StyleSheet.create({
  container: { // styles for the entire grid display page
    flex: 1,
    padding: 10,
  },

  contentRow: { // styles for the row that contains the AACBoard and PreferredWords components
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 10,
    flex: 1,
  },

  boardContainer: { // styles for the AACBoard component
    flex: 1,
    marginRight: 0,
  },

});