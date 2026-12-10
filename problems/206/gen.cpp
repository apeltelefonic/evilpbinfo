#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*389);
if(t==1){puts("4\n0 0\n5 5\n1 2\n7 7");return 0;}
if(t==2){puts("2\n-1000000000 -1000000000\n1000000000 1000000000");return 0;}
if(t==3){puts("3\n4 4\n4 4\n9 9");return 0;}
int n=t<5?50:100000;printf("%d\n",n);long long L=t<5?100:t==6?1000:1000000000;
for(int i=0;i<n;i++){long long x,y;if(t==7){x=i*2;y=0;}else if(t==8){x=(long long)(r()%2000001)-1000000;y=(i%2)*1000000000LL;}else{x=(long long)(r()%(2*L+1))-L;y=(long long)(r()%(2*L+1))-L;}printf("%lld %lld\n",x,y);}}
