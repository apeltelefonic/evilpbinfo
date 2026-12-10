#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*701);
if(t==1){puts("3\n1432219");return 0;}
if(t==2){puts("0\n7");return 0;}
if(t==3){puts("2\n99999");return 0;}
int n=t<5?20:1000000;string s;for(int i=0;i<n;i++)s+='0'+r()%(t==6?2:10);if(t==7)for(int i=0;i<n;i++)s[i]='0'+(9-i%10);if(t==8)for(int i=0;i<n;i++)s[i]='0'+i%10;if(s[0]=='0')s[0]='1';
int k=t==9?n-1:t==10?n/2:(int)(r()%n);printf("%d\n%s\n",k,s.c_str());}
