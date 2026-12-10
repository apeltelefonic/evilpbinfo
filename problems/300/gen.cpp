#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*991);
if(t==1){puts("3 3\n131\n191\n111");return 0;}
if(t==2){puts("1 1\n7");return 0;}
int n=t<5?8:1000,m=t<5?9:1000;if(t==4)n=1;printf("%d %d\n",n,m);vector<string>g(n,string(m,'1'));
for(int i=0;i<n;i++)for(int j=0;j<m;j++){int x=r()%9+1;if(t==6)x=9;if(t==7||t==8){bool wall=(j%4==1&&i!=(t==7?n-1:0)&&!(j%8==5&&i==0))||(j%4==3&&i!=0&&!(j%8==7&&i==n-1));wall=(j%4==1)?(i!=n-1):(j%4==3)?(i!=0):false;x=wall?9:1;}g[i][j]='0'+x;}
for(auto&s:g)puts(s.c_str());}
