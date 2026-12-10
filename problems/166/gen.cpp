#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*157);
if(t==1){puts("7 2\n1 2 1 3 4 3 3");return 0;}
if(t==2){puts("1 1\n0");return 0;}
int n=t<5?50:1000000,k,M;
if(t==3){k=1;M=3;}else if(t==4){k=3;M=6;}else if(t==5){k=1;M=2;}else if(t==6){k=10;M=30;}else if(t==7){k=1000;M=3000;}else if(t==8){k=n;M=1000001;}else{k=50;M=1000001;}
printf("%d %d\n",n,k);int cur=r()%M;for(int i=0;i<n;i++){if(t==9&&r()%5){}else cur=r()%M;if(t==9)cur=(cur+(r()%60==0))%M;printf("%d ",t==9?(int)(r()%60)+cur%1000:cur);}puts("");}
