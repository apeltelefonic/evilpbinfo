#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1013);
if(t==1){puts("aba\nababa");return 0;}
if(t==2){puts("z\na");return 0;}
if(t==3){puts("aaaa\naa");return 0;}
int n=t<6?50:1000000,m=t<6?3:t==6?1:t==7?1000:t==8?500000:t==9?20:5;int A=t==9||t==10?2:t<6?2:26;string T,Pp;
for(int i=0;i<n;i++)T+='a'+r()%A;if(t==4||t==7){T=string(n,'a');}for(int i=0;i<m;i++)Pp+='a'+r()%A;if(t==4||t==7)Pp=string(m,'a');if(t==8)Pp=T.substr(1234,m);
printf("%s\n%s\n",Pp.c_str(),T.c_str());}
