#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*971);
if(t==1){puts("4 2\n0 0\n1 0\n10 0\n11 0");return 0;}
if(t==2){puts("2 2\n-1000000 -1000000\n1000000 1000000");return 0;}
if(t==3){puts("3 3\n5 5\n5 5\n7 7");return 0;}
int n=t<5?10:2000,k=t==4?3:t==5?2:t==6?n:t==7?10:t==8?100:(int)(r()%(n-1))+2;long long L=t<5?50:1000000;printf("%d %d\n",n,k);
int cl=t==7?10:0;vector<pair<long long,long long>>cen;for(int i=0;i<cl;i++)cen.push_back({(long long)(r()%(2*L+1))-L,(long long)(r()%(2*L+1))-L});
for(int i=0;i<n;i++){long long x,y;if(cl){auto q=cen[i%cl];x=max(-L,min(L,q.first+(long long)(r()%2001)-1000));y=max(-L,min(L,q.second+(long long)(r()%2001)-1000));}else{x=(long long)(r()%(2*L+1))-L;y=(long long)(r()%(2*L+1))-L;}printf("%lld %lld\n",x,y);}}
