#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

int main(){std::string s;rl(s);for(auto&c:s){if(c>='a'&&c<='z')c-=32;else if(c>='A'&&c<='Z')c+=32;}puts(s.c_str());}
