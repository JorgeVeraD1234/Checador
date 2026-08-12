import {View, Text, TextInput, TouchableOpacity} from 'react-native'
import axioss from 'axios'
import {useState} from 'react'
import { Image } from 'react-native'
import { LoginStyles } from 'styles/styles_login'






export const Register = ()=>{
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")


    return(
        <View style={LoginStyles.container}>
            <View style={LoginStyles.formCard}>
                <View style={LoginStyles.logoContainer}>
                    <Image

                    />
                </View>
                <Text style={LoginStyles.title}> Crear usuario </Text>

                <View style={LoginStyles.inputContainer}>
                    <TextInput
                        style={LoginStyles.input}
                        placeholder='Ingresa tu nombre'
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={LoginStyles.inputContainer}>
                    <TextInput
                        style={LoginStyles.input}
                        placeholder='Ingresa tu email'
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                <View style={LoginStyles.inputContainer}>
                    <TextInput
                        style={LoginStyles.input}
                        placeholder='Ingresa tu password'
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                <TouchableOpacity style={LoginStyles.loginButton}>
                    <Text style={LoginStyles.loginButtonText}>
                        Crear
                    </Text>
                </TouchableOpacity>

            </View>
        </View>
    )
}






