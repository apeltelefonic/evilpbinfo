#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*709);
if(t==1){puts("4 6\n3 5 3 4");return 0;}
if(t==2){puts("1 5\n5");return 0;}
if(t==3){puts("3 10\n5 5 5");return 0;}
int n=t<5?10:200000;long long L=t<5?20:t==5?2:1000000000;printf("%d %lld\n",n,L);
for(int i=0;i<n;i++){long long w=t==5?1:t==6?L:t==7?L/2:t==8?L/2+1:(long long)(r()%L)+1;printf("%lld ",w);}puts("");}
