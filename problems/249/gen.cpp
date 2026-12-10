#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*641);
if(t==1){puts("iadul\ndiavol");return 0;}
if(t==2){puts("a\nb");return 0;}
if(t==3){puts("abc\nabc");return 0;}
int n=t<5?15:3000,m=t<5?12:t==6?1:3000;int A=t==7?2:t==8?26:4;string x,y;for(int i=0;i<n;i++)x+='a'+r()%A;for(int i=0;i<m;i++)y+='a'+r()%A;
if(t==9){y=x;reverse(y.begin(),y.end());}if(t==10){y=x;for(int k=0;k<100;k++)y[r()%m]='z';}
puts(x.c_str());puts(y.c_str());}
