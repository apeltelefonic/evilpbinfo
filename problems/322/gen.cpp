#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1129);
if(t==1){puts("5 2\n1 2 1 2 3");return 0;}
if(t==2){puts("1 1\n0");return 0;}
int n=t<5?30:1000000,k,M;if(t==3){k=2;M=3;}else if(t==4){k=3;M=5;}else if(t==5){k=1;M=1;}else if(t==6){k=5;M=10;}else if(t==7){k=100;M=300;}else if(t==8){k=n;M=1000001;}else if(t==9){k=1000;M=1000001;}else{k=20;M=40;}
printf("%d %d\n",n,k);for(int i=0;i<n;i++)printf("%d ",(int)(r()%M));puts("");}
