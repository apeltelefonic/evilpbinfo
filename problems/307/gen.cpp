#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1033);
if(t==1){puts("iadul");return 0;}
if(t==2){puts("z");return 0;}
if(t==3){puts("bbbbba");return 0;}
int n=t<5?30:1000000;int A=t==5?1:t==6?2:t==4?3:26;string s;for(int i=0;i<n;i++)s+='a'+r()%A;
if(t==7){string b="aab";s="";while((int)s.size()<n)s+=b;s.resize(n-n%3);}
if(t==8){s=string(n-1,'a')+"b";rotate(s.begin(),s.begin()+n/3,s.end());}
if(t==9){string b;for(int i=0;i<1000;i++)b+='a'+r()%2;s="";while((int)s.size()<n)s+=b;}
puts(s.c_str());}
