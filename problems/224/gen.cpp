#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*467);
if(t==1){puts("3\n08:00 09:30\n09:00 10:00\n13:15 13:45");return 0;}
if(t==2){puts("1\n00:00 23:59");return 0;}
if(t==3){puts("2\n10:00 11:00\n11:00 12:00");return 0;}
int n=t<5?10:100000;printf("%d\n",n);
for(int i=0;i<n;i++){int s,e;if(t==9){s=(i*7)%1400;e=s+1;}else{int L=t==6?3:t==7?60:t==8?1:300;s=r()%(1439);e=s+1+r()%L;if(e>1439)e=1439;}printf("%02d:%02d %02d:%02d\n",s/60,s%60,e/60,e%60);}}
