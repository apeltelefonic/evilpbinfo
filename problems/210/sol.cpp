#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

int main(){std::string s;rl(s);int f[26]={0};for(char c:s)if(c>='a'&&c<='z')f[c-'a']++;int b=0;for(int i=1;i<26;i++)if(f[i]>f[b])b=i;int k=(b-4+26)%26;
for(auto&c:s)if(c>='a'&&c<='z')c='a'+(c-'a'-k+26)%26;puts(s.c_str());}
