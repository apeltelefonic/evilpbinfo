#include <bits/stdc++.h>
using namespace std;
int main(){ long long k; string s; cin>>k; getline(cin,s); getline(cin,s); while(!s.empty()&&s.back()=='\r') s.pop_back(); int d=k%26; for(char&ch:s) if(ch>='a'&&ch<='z') ch='a'+(ch-'a'-d+26)%26; printf("%s\n",s.c_str()); }
