#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1069);
if(t==1){puts("4\n0 3 8 5\n3 0 4 9\n8 4 0 2\n5 9 2 0");return 0;}
if(t==2){puts("1\n0");return 0;}
if(t==3){puts("2\n0 7\n3 0");return 0;}
int n=t<6?t+2:t<9?15:16;printf("%d\n",n);vector<pair<int,int>>pt(n);for(auto&p:pt)p={(int)(r()%1000),(int)(r()%1000)};
for(int i=0;i<n;i++){for(int j=0;j<n;j++){long long x=i==j?0:t==8?abs(pt[i].first-pt[j].first)+abs(pt[i].second-pt[j].second):t==9?1000000:(long long)(r()%1000000)+1;printf("%lld ",x);}puts("");}}
