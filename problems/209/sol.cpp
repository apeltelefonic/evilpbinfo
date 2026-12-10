#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

int main(){std::string s;rl(s);long long sum=0,cur=0;bool in=false;for(char c:s){if(c>='0'&&c<='9'){cur=cur*10+(c-'0');in=true;}else{if(in)sum+=cur;cur=0;in=false;}}if(in)sum+=cur;printf("%lld\n",sum);}
