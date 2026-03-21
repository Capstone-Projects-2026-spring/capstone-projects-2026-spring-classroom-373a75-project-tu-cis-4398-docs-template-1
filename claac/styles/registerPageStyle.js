import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  container:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    padding:20
  },
  title:{
    fontSize:24,
    marginBottom:30
  },
  input:{
    width:"90%",
    borderWidth:1,
    padding:12,
    marginBottom:15,
    borderRadius:6
  },
  
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "60%",
    gap: 15,
    marginTop: 20,
    width: "100%",
  },

  button: {
    backgroundColor: "#5a99dd",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderColor: "#5a99dd",
    borderWidth: 1,
    minWidth: 100,
    alignItems: "center",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  buttonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "500",
  }
});